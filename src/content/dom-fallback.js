import { getSlug, isContest, isDaily } from './parse.js';
import { resolveOutcome } from './verdict.js';

const EXACT_VERDICT_LABELS = {
  'Accepted': 'accepted',
  'Wrong Answer': 'wrong_answer',
  'Time Limit Exceeded': 'time_limit',
  'Memory Limit Exceeded': 'memory_limit',
  'Output Limit Exceeded': 'output_limit',
  'Runtime Error': 'runtime_error',
  'Compile Error': 'compile_error',
};

/**
 * Validates that an element is strictly inside the active submission result panel,
 * and never inside history tables, tabs, navigation, or past submission rows.
 */
function isInsideResultPanel(el) {
  if (!el || typeof el.closest !== 'function') return false;
  // Disqualify any element inside history tables, lists, tabs, or headers
  if (el.closest('table, tbody, tr, td, nav, a, header, [role="tablist"], [role="tab"], .ant-table, .submissions-list')) {
    return false;
  }
  // Check if it's inside a dedicated submission result container
  const panel = el.closest(
    '[data-e2e-locator="submission-result"], [data-cy="submission-result"], .submission-result-container, [class*="result-pane"], [class*="submission-result"]',
  );
  if (panel) return true;

  // Fallback: if data-e2e-locator="submission-result" is the element itself
  return el.getAttribute?.('data-e2e-locator') === 'submission-result';
}

/**
 * Searches the DOM strictly in the active submission result panel.
 * Never searches the whole page or history tables.
 * Can never invent a success: for "Accepted", requires runtime AND memory result blocks.
 */
export function findDomVerdict(root = (typeof document !== 'undefined' ? document : null)) {
  if (!root) return null;

  // 1. First preference: exact locator for the active result heading
  let resultEl = root.querySelector?.('[data-e2e-locator="submission-result"]');

  // 2. If not found via direct locator, find element in dedicated active result container
  if (!resultEl) {
    const candidates = root.querySelectorAll?.('h3, h4, div, span');
    if (candidates) {
      for (const el of candidates) {
        if (el.children && el.children.length > 0) continue;
        const text = el.textContent?.trim();
        if (text && EXACT_VERDICT_LABELS[text] && isInsideResultPanel(el)) {
          resultEl = el;
          break;
        }
      }
    }
  }

  if (!resultEl) return null;

  const rawText = resultEl.textContent?.trim() || '';
  const verdictKey = EXACT_VERDICT_LABELS[rawText];
  if (!verdictKey) return null;

  // Find the parent panel to inspect runtime & memory
  const panel = resultEl.closest?.('[data-e2e-locator="submission-result"], [data-cy="submission-result"], [class*="result-pane"], [class*="submission-result"]') || resultEl.parentElement;

  // Extract runtime & memory metrics
  const details = extractMetrics(panel || root);

  // Strict golden rule for Accepted via DOM:
  // Must find BOTH runtime and memory blocks in the result panel.
  if (verdictKey === 'accepted') {
    if (!details.runtime || (details.runtimePercentile == null && details.memoryPercentile == null)) {
      console.debug('[LeetCode Effects DOM Fallback] Discarded unconfirmed Accepted: missing runtime/memory blocks in panel');
      return null;
    }
  }

  return {
    verdict: verdictKey,
    verdictLabel: rawText.toUpperCase(),
    runtime: details.runtime,
    runtimePercentile: details.runtimePercentile,
    memoryPercentile: details.memoryPercentile,
  };
}

function extractMetrics(container) {
  let runtime = null;
  let runtimePercentile = null;
  let memoryPercentile = null;

  const textNodes = container.querySelectorAll?.('div, span, p') || [];
  for (const el of textNodes) {
    if (el.children && el.children.length > 0) continue;
    const text = el.textContent?.trim() || '';
    const parentText = el.parentElement?.textContent || '';

    if (!runtime) {
      const mRuntime = /(\d+(?:\.\d+)?\s*(?:ms|s))\b/i.exec(text);
      if (mRuntime && /runtime/i.test(parentText)) {
        runtime = mRuntime[1];
      }
    }
    if (runtimePercentile == null) {
      const mBeats = /(?:beats|top)\s+(\d+(?:\.\d+)?)\s*%/i.exec(text);
      if (mBeats && !/memory/i.test(parentText)) {
        runtimePercentile = Math.round(Number(mBeats[1]) * 10) / 10;
      }
    }
    if (memoryPercentile == null) {
      const mMem = /(?:beats|top)\s+(\d+(?:\.\d+)?)\s*%/i.exec(text);
      if (mMem && /memory/i.test(parentText)) {
        memoryPercentile = Math.round(Number(mMem[1]) * 10) / 10;
      }
    }
  }

  return { runtime, runtimePercentile, memoryPercentile };
}

export function isSubmitButton(el) {
  if (!el || typeof el.getAttribute !== 'function') return false;
  if (el.getAttribute('data-e2e-locator') === 'console-submit-button') return true;
  if (el.getAttribute('data-cy') === 'submit-code-btn') return true;
  const text = el.textContent?.trim() || '';
  return /^\s*Submit\s*$/i.test(text) && !/Run/i.test(text);
}

export function isRunButton(el) {
  if (!el || typeof el.getAttribute !== 'function') return false;
  if (el.getAttribute('data-e2e-locator') === 'console-run-button') return true;
  if (el.getAttribute('data-cy') === 'run-code-btn') return true;
  const text = el.textContent?.trim() || '';
  return /^\s*Run(\s+Code)?\s*$/i.test(text);
}

let activePendingSubmission = null;

export function cancelDomFallback() {
  if (activePendingSubmission) {
    if (activePendingSubmission.timer) {
      clearTimeout(activePendingSubmission.timer);
    }
    activePendingSubmission.cancelled = true;
    activePendingSubmission = null;
    console.debug('[LeetCode Effects DOM Fallback] Pending fallback cancelled');
  }
}

/**
 * Initializes the DOM fallback mechanism.
 * Strictly a safety net:
 * - Only runs if a Submit click happened in the last 60 seconds
 * - At least 5 seconds have elapsed without a network result
 * - Scoped strictly to the active result panel (never history tables)
 */
export function startDomFallback({ onEvent, fetchDifficulty, isHandled, markHandled, onUserSubmit = () => {} }) {
  if (typeof document === 'undefined') return () => {};

  let observer = null;

  const tryTriggerFallback = async () => {
    if (!activePendingSubmission || activePendingSubmission.cancelled || activePendingSubmission.handled) {
      return;
    }
    const now = Date.now();
    // Must be at least 5 seconds after submit, and within 60 seconds
    if (now < activePendingSubmission.armedAt) return;
    if (now - activePendingSubmission.time > 60000) {
      cancelDomFallback();
      return;
    }

    const domResult = findDomVerdict(document);
    if (!domResult) return;

    const outcome = resolveOutcome(domResult.verdict);
    if (!outcome.play) {
      console.debug('[LeetCode Effects DOM Fallback] Discarded: invalid or unknown verdict', domResult.verdict);
      return;
    }

    const id = `dom-${activePendingSubmission.time}`;
    if (isHandled(id) || isHandled(activePendingSubmission.time)) {
      activePendingSubmission.handled = true;
      return;
    }

    activePendingSubmission.handled = true;
    markHandled(id);
    markHandled(activePendingSubmission.time);

    console.debug('[LeetCode Effects] DOM fallback confirmed for submission', id, domResult.verdict);

    const slug = getSlug(location.pathname);
    if (!slug) {
      console.debug('[LeetCode Effects] DOM fallback skipped: could not determine slug');
      return;
    }

    const difficulty = await fetchDifficulty(slug);
    const event = {
      submissionId: id,
      slug,
      difficulty,
      verdict: domResult.verdict,
      verdictLabel: domResult.verdictLabel,
      runtime: domResult.runtime,
      runtimePercentile: domResult.runtimePercentile,
      memoryPercentile: domResult.memoryPercentile,
      isDaily: isDaily(location.search),
      isContest: isContest(location.pathname),
      timestamp: now,
      source: 'dom',
    };

    onEvent(event);
  };

  const onDocumentClick = (e) => {
    const btn = e.target?.closest?.('button, [role="button"]');
    if (!btn) return;

    if (isRunButton(btn)) {
      console.debug('[LeetCode Effects] Run button clicked; ignoring');
      return;
    }

    if (isSubmitButton(btn)) {
      console.debug('[LeetCode Effects] Submit button clicked. Arming DOM fallback (5s timeout)');
      cancelDomFallback();
      onUserSubmit();

      const now = Date.now();
      activePendingSubmission = {
        time: now,
        armedAt: now + 5000,
        handled: false,
        cancelled: false,
        timer: null,
      };

      activePendingSubmission.timer = setTimeout(() => {
        if (activePendingSubmission && !activePendingSubmission.handled && !activePendingSubmission.cancelled) {
          console.debug('[LeetCode Effects] 5s elapsed without network event. Checking DOM fallback');
          tryTriggerFallback();
        }
      }, 5050);
    }
  };

  document.addEventListener('click', onDocumentClick, true);

  observer = new MutationObserver(() => {
    if (activePendingSubmission && !activePendingSubmission.handled && !activePendingSubmission.cancelled && Date.now() >= activePendingSubmission.armedAt) {
      tryTriggerFallback();
    }
  });

  const targetNode = document.body || document.documentElement;
  if (targetNode) {
    observer.observe(targetNode, { childList: true, subtree: true, characterData: true });
  }

  return () => {
    document.removeEventListener('click', onDocumentClick, true);
    cancelDomFallback();
    if (observer) observer.disconnect();
  };
}
