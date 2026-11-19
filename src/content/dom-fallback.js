import { getSlug, isContest, isDaily } from './parse.js';
import { resolveOutcome } from './verdict.js';

const EXACT_VERDICTS = {
  'Accepted': { verdict: 'accepted', label: 'ACCEPTED' },
  'Wrong Answer': { verdict: 'wrong_answer', label: 'WRONG ANSWER' },
  'Time Limit Exceeded': { verdict: 'time_limit', label: 'TIME LIMIT EXCEEDED' },
  'Memory Limit Exceeded': { verdict: 'memory_limit', label: 'MEMORY LIMIT EXCEEDED' },
  'Output Limit Exceeded': { verdict: 'output_limit', label: 'OUTPUT LIMIT EXCEEDED' },
  'Runtime Error': { verdict: 'runtime_error', label: 'RUNTIME ERROR' },
  'Compile Error': { verdict: 'compile_error', label: 'COMPILE ERROR' },
};

const VERDICT_PATTERNS = [
  { re: /^\s*Accepted(?:\s+\d+\s*\/\s*\d+\s+testcases?\s+passed)?\s*$/i, verdict: 'accepted', label: 'ACCEPTED' },
  { re: /^\s*Wrong\s+Answer(?:\s+\d+\s*\/\s*\d+\s+testcases?\s+passed)?\s*$/i, verdict: 'wrong_answer', label: 'WRONG ANSWER' },
  { re: /^\s*Time\s+Limit\s+Exceeded\s*$/i, verdict: 'time_limit', label: 'TIME LIMIT EXCEEDED' },
  { re: /^\s*Memory\s+Limit\s+Exceeded\s*$/i, verdict: 'memory_limit', label: 'MEMORY LIMIT EXCEEDED' },
  { re: /^\s*Output\s+Limit\s+Exceeded\s*$/i, verdict: 'output_limit', label: 'OUTPUT LIMIT EXCEEDED' },
  { re: /^\s*Runtime\s+Error\s*$/i, verdict: 'runtime_error', label: 'RUNTIME ERROR' },
  { re: /^\s*Compile\s+Error\s*$/i, verdict: 'compile_error', label: 'COMPILE ERROR' },
];

function isNotHistoryRow(el) {
  if (!el || typeof el.closest !== 'function') return true;
  if (el.closest('table, tbody, tr, td, .ant-table, .submissions-list, .history-list')) {
    return false;
  }
  return true;
}

function hasActiveSubmissionCues(container) {
  if (!container) return false;
  const text = container.textContent || '';
  if (/testcases?\s+passed/i.test(text)) return true;
  if (/submitted\s+at/i.test(text)) return true;
  if (/Runtime/i.test(text) && (/Beats/i.test(text) || /\bms\b/i.test(text))) return true;
  if (/Memory/i.test(text) && (/Beats/i.test(text) || /\bMB\b/i.test(text))) return true;
  if (/Line\s+\d+:\s*(?:Char\s+\d+:)?\s*error/i.test(text)) return true;
  return false;
}

function matchVerdictText(text) {
  if (!text) return null;
  const trimmed = text.trim();
  if (EXACT_VERDICTS[trimmed]) return EXACT_VERDICTS[trimmed];
  for (const item of VERDICT_PATTERNS) {
    if (item.re.test(trimmed)) return item;
  }
  return null;
}

/**
 * Searches the DOM strictly in the active submission result panel.
 * Never searches history tables.
 */
export function findDomVerdict(root = (typeof document !== 'undefined' ? document : null)) {
  if (!root) return null;

  // 1. Direct locator match
  let resultEl = root.querySelector?.('[data-e2e-locator="submission-result"]');
  if (!resultEl) {
    resultEl = root.querySelector?.('[data-cy="submission-result"]');
  }

  let matched = null;
  if (resultEl) {
    matched = matchVerdictText(resultEl.textContent);
  }

  // 2. Candidate elements search
  if (!matched) {
    const candidates = root.querySelectorAll?.('h2, h3, h4, div, span') || [];
    for (const el of candidates) {
      if (!isNotHistoryRow(el)) continue;
      if (el.children && el.children.length > 0) continue;

      const candidateMatch = matchVerdictText(el.textContent);
      if (!candidateMatch) continue;

      // Verify either dedicated container or active submission cues
      const hasDedicatedContainer = el.closest?.(
        '[data-e2e-locator="submission-result"], [data-cy="submission-result"], .submission-result-container, [class*="result-pane"], [class*="submission-result"]',
      );
      const panel = el.closest?.('section, main, article, [role="tabpanel"], div') || el.parentElement;
      const hasCues = hasActiveSubmissionCues(panel);

      if (hasDedicatedContainer || hasCues) {
        resultEl = el;
        matched = candidateMatch;
        break;
      }
    }
  }

  if (!matched || !resultEl) return null;

  const panel = resultEl.closest?.(
    '[data-e2e-locator="submission-result"], [data-cy="submission-result"], .submission-result-container, [class*="result-pane"], [class*="submission-result"], section, main, article, [role="tabpanel"], div',
  ) || resultEl.parentElement || root;

  const details = extractMetrics(panel || root);

  // Strict golden rule for Accepted via DOM:
  // Must find runtime or memory metrics block
  if (matched.verdict === 'accepted') {
    if (!details.runtime && details.runtimePercentile == null && details.memoryPercentile == null) {
      console.debug('[LeetCode Effects DOM Fallback] Discarded unconfirmed Accepted: missing runtime/memory blocks in panel');
      return null;
    }
  }

  return {
    verdict: matched.verdict,
    verdictLabel: matched.label,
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
  if (!el) return false;
  const btn = (typeof el.closest === 'function') ? el.closest('button, [role="button"]') : el;
  if (!btn) return false;

  if (typeof btn.getAttribute === 'function') {
    if (btn.getAttribute('data-e2e-locator') === 'console-submit-button') return true;
    if (btn.getAttribute('data-cy') === 'submit-code-btn') return true;
  }

  const text = (btn.textContent || '').trim();
  const aria = (typeof btn.getAttribute === 'function' ? btn.getAttribute('aria-label') : '') || '';
  const title = (typeof btn.getAttribute === 'function' ? btn.getAttribute('title') : '') || '';

  const isSubmitText = /\bSubmit\b/i.test(text) || /\bSubmit\b/i.test(aria) || /\bSubmit\b/i.test(title);
  const isRun = /\bRun\b/i.test(text) || /\bRun\b/i.test(aria);

  return isSubmitText && !isRun;
}

export function isRunButton(el) {
  if (!el) return false;
  const btn = (typeof el.closest === 'function') ? el.closest('button, [role="button"]') : el;
  if (!btn) return false;

  if (typeof btn.getAttribute === 'function') {
    if (btn.getAttribute('data-e2e-locator') === 'console-run-button') return true;
    if (btn.getAttribute('data-cy') === 'run-code-btn') return true;
  }

  const text = (btn.textContent || '').trim();
  const aria = (typeof btn.getAttribute === 'function' ? btn.getAttribute('aria-label') : '') || '';
  return /\bRun(\s+Code)?\b/i.test(text) || /\bRun\b/i.test(aria);
}

let activePendingSubmission = null;

export function cancelDomFallback() {
  if (activePendingSubmission) {
    if (activePendingSubmission.timer) {
      clearTimeout(activePendingSubmission.timer);
    }
    if (activePendingSubmission.interval) {
      clearInterval(activePendingSubmission.interval);
    }
    activePendingSubmission.cancelled = true;
    activePendingSubmission = null;
    console.debug('[LeetCode Effects DOM Fallback] Pending fallback cancelled');
  }
}

/**
 * Initializes the DOM fallback mechanism.
 */
export function startDomFallback({ onEvent, fetchDifficulty, isHandled, markHandled, onUserSubmit = () => {} }) {
  if (typeof document === 'undefined') return () => {};

  let observer = null;

  const tryTriggerFallback = async () => {
    if (!activePendingSubmission || activePendingSubmission.cancelled || activePendingSubmission.handled) {
      return;
    }
    const now = Date.now();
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
      cancelDomFallback();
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

    cancelDomFallback();
    onEvent(event);
  };

  const triggerSubmitArm = () => {
    console.debug('[LeetCode Effects] Submit action registered. Arming DOM fallback');
    cancelDomFallback();
    onUserSubmit();

    const now = Date.now();
    activePendingSubmission = {
      time: now,
      armedAt: now + 400,
      handled: false,
      cancelled: false,
      timer: null,
      interval: null,
    };

    activePendingSubmission.interval = setInterval(() => {
      if (activePendingSubmission && !activePendingSubmission.handled && !activePendingSubmission.cancelled) {
        tryTriggerFallback();
      }
    }, 350);
  };

  const onDocumentClick = (e) => {
    const btn = e.target?.closest?.('button, [role="button"]');
    if (!btn) return;

    if (isRunButton(btn)) {
      console.debug('[LeetCode Effects] Run button clicked; ignoring');
      return;
    }

    if (isSubmitButton(btn)) {
      triggerSubmitArm();
    }
  };

  const onDocumentKeydown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      triggerSubmitArm();
    }
  };

  document.addEventListener('click', onDocumentClick, true);
  document.addEventListener('keydown', onDocumentKeydown, true);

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
    document.removeEventListener('keydown', onDocumentKeydown, true);
    cancelDomFallback();
    if (observer) observer.disconnect();
  };
}
