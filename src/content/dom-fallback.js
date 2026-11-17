import { getSlug, isContest, isDaily, resolveVerdict } from './parse.js';

const VERDICT_PATTERN = /^(Accepted|Wrong Answer|Time Limit Exceeded|Memory Limit Exceeded|Output Limit Exceeded|Runtime Error|Compile Error)$/i;

/**
 * Searches the DOM for a visible verdict in the submission result area.
 */
export function findDomVerdict(root = (typeof document !== 'undefined' ? document : null)) {
  if (!root) return null;

  // 1. Try known LeetCode data attributes
  const knownResult = root.querySelector?.('[data-e2e-locator="submission-result"]');
  if (knownResult) {
    const text = knownResult.textContent?.trim();
    if (text && VERDICT_PATTERN.test(text)) {
      return extractResultDetails(root, text);
    }
  }

  // 2. Search leaf elements in the DOM with an exact verdict label
  const candidates = root.querySelectorAll?.('div, span, h4, p');
  if (candidates) {
    for (const el of candidates) {
      if (el.children.length === 0) {
        const text = el.textContent?.trim();
        if (text && VERDICT_PATTERN.test(text)) {
          // Verify it's not a button or navigation link
          if (!el.closest?.('button, nav, a, header')) {
            return extractResultDetails(root, text);
          }
        }
      }
    }
  }

  return null;
}

function extractResultDetails(root, verdictText) {
  const { verdict, verdictLabel } = resolveVerdict(verdictText);

  // Look for runtime (e.g. "3 ms" or "Runtime: 3 ms")
  let runtime = null;
  let runtimePercentile = null;
  let memoryPercentile = null;

  const textNodes = root.querySelectorAll?.('div, span, p') || [];
  for (const el of textNodes) {
    if (el.children.length === 0) {
      const text = el.textContent?.trim() || '';
      if (!runtime) {
        const mRuntime = /(\d+(?:\.\d+)?\s*(?:ms|s))\b/i.exec(text);
        if (mRuntime && /runtime/i.test(el.parentElement?.textContent || '')) {
          runtime = mRuntime[1];
        }
      }
      if (runtimePercentile == null) {
        const mBeats = /(?:beats|top)\s+(\d+(?:\.\d+)?)\s*%/i.exec(text);
        if (mBeats && !/memory/i.test(el.parentElement?.textContent || '')) {
          runtimePercentile = Math.round(Number(mBeats[1]) * 10) / 10;
        }
      }
      if (memoryPercentile == null) {
        const mMem = /(?:beats|top)\s+(\d+(?:\.\d+)?)\s*%/i.exec(text);
        if (mMem && /memory/i.test(el.parentElement?.textContent || '')) {
          memoryPercentile = Math.round(Number(mMem[1]) * 10) / 10;
        }
      }
    }
  }

  return {
    verdict,
    verdictLabel,
    runtime,
    runtimePercentile,
    memoryPercentile,
  };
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

/**
 * Initializes the DOM fallback mechanism.
 * Listens for Submit button clicks and monitors DOM mutations after a 3-second delay
 * if no network event handled the submission.
 */
export function startDomFallback({ onEvent, fetchDifficulty, isHandled, markHandled }) {
  if (typeof document === 'undefined') return () => {};

  let pendingSubmission = null;
  let observer = null;

  const tryTriggerFallback = async () => {
    if (!pendingSubmission || pendingSubmission.handled) return;
    const now = Date.now();
    if (now < pendingSubmission.armedAt) return;

    const domResult = findDomVerdict(document);
    if (!domResult) return;

    const id = `dom-${pendingSubmission.time}`;
    if (isHandled(id) || isHandled(pendingSubmission.time)) {
      pendingSubmission.handled = true;
      return;
    }

    pendingSubmission.handled = true;
    markHandled(id);
    markHandled(pendingSubmission.time);

    console.debug('[LeetCode Effects] DOM fallback triggered for submission', id, domResult.verdict);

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
      console.debug('[LeetCode Effects] Submit button clicked. Arming DOM fallback (3s timeout)');
      if (pendingSubmission?.timer) clearTimeout(pendingSubmission.timer);

      const now = Date.now();
      pendingSubmission = {
        time: now,
        armedAt: now + 3000,
        handled: false,
        timer: null,
      };

      pendingSubmission.timer = setTimeout(() => {
        if (pendingSubmission && !pendingSubmission.handled) {
          console.debug('[LeetCode Effects] 3s elapsed without network event. Checking DOM fallback');
          tryTriggerFallback();
        }
      }, 3050);
    }
  };

  document.addEventListener('click', onDocumentClick, true);

  observer = new MutationObserver(() => {
    if (pendingSubmission && !pendingSubmission.handled && Date.now() >= pendingSubmission.armedAt) {
      tryTriggerFallback();
    }
  });

  const targetNode = document.body || document.documentElement;
  if (targetNode) {
    observer.observe(targetNode, { childList: true, subtree: true, characterData: true });
  }

  return () => {
    document.removeEventListener('click', onDocumentClick, true);
    if (pendingSubmission?.timer) clearTimeout(pendingSubmission.timer);
    if (observer) observer.disconnect();
  };
}
