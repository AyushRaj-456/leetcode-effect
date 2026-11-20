import { getSlug, isContest, isDaily } from './parse.js';
import { resolveOutcome } from './verdict.js';
import { recordPipelineStage } from '../shared/pipeline-logger.js';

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
  if (el.closest('table, tbody, tr, td, .ant-table, .submissions-list, .history-list, [class*="submission-list"], [data-track-load*="submission_list"]')) {
    return false;
  }
  // Ignore tab buttons/headers (e.g. tabs labeled "Accepted" or "Description")
  if (el.getAttribute?.('role') === 'tab' || el.closest?.('[role="tablist"], [role="tab"], .ant-tabs-nav')) {
    return false;
  }
  return true;
}

function getNodeAllText(container) {
  if (!container) return '';
  return (container.body ? container.body.textContent : (container.documentElement ? container.documentElement.textContent : container.textContent)) || '';
}

function hasActiveSubmissionCues(container) {
  if (!container) return false;
  const text = getNodeAllText(container);
  if (/testcases?\s+passed/i.test(text)) return true;
  if (/submitted\s+at/i.test(text)) return true;
  if (/Runtime/i.test(text) && (/Beats/i.test(text) || /\bms\b/i.test(text))) return true;
  if (/Memory/i.test(text) && (/Beats/i.test(text) || /\bMB\b/i.test(text))) return true;
  if (/Line\s+\d+:\s*(?:Char\s+\d+:)?\s*error/i.test(text)) return true;
  if (/Compile\s+Error/i.test(text) && (/error/i.test(text) || /testcase/i.test(text))) return true;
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
 * Finds the nearest submission panel/tab container that holds the full result view.
 */
export function findSubmissionContainer(el, root = (typeof document !== 'undefined' ? document : null)) {
  if (!el) return root;

  // 1. Dedicated result container locator
  const dedicated = el.closest?.(
    '[data-e2e-locator="submission-result"], [data-cy="submission-result"], .submission-result-container, [class*="result-pane"], [class*="submission-result"]',
  );
  if (dedicated && hasActiveSubmissionCues(dedicated)) return dedicated;

  // 2. Climb up parent hierarchy searching for the container holding both testcases and runtime/memory
  let curr = el.parentElement;
  let bestContainer = null;
  let depth = 0;
  const rootBody = root?.body || root;
  while (curr && curr !== root && curr !== rootBody && depth < 16) {
    if (hasActiveSubmissionCues(curr)) {
      bestContainer = curr;
      const text = getNodeAllText(curr);
      if (/testcases?\s+passed/i.test(text) && (/Runtime/i.test(text) || /Memory/i.test(text))) {
        return curr;
      }
    }
    curr = curr.parentElement;
    depth++;
  }

  const tabpanel = el.closest?.('[role="tabpanel"]');
  if (tabpanel && hasActiveSubmissionCues(tabpanel)) return tabpanel;

  return bestContainer || tabpanel || el.closest?.('section, main, article') || root;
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

      const hasDedicatedContainer = el.closest?.(
        '[data-e2e-locator="submission-result"], [data-cy="submission-result"], .submission-result-container, [class*="result-pane"], [class*="submission-result"]',
      );
      const container = findSubmissionContainer(el, root);
      const hasCues = hasActiveSubmissionCues(container);

      if (hasDedicatedContainer || hasCues) {
        resultEl = el;
        matched = candidateMatch;
        break;
      }
    }
  }

  if (!matched || !resultEl) return null;

  const panel = findSubmissionContainer(resultEl, root) || root;
  let details = extractMetrics(panel);

  // If metrics missing from panel, fallback to checking root/body container
  if (matched.verdict === 'accepted' && !details.runtime && details.runtimePercentile == null && details.memoryPercentile == null) {
    const rootTarget = (root && root.body) ? root.body : (root && root.documentElement) ? root.documentElement : root;
    if (panel !== rootTarget) {
      details = extractMetrics(rootTarget);
    }
  }

  // Strict golden rule for Accepted via DOM:
  // Must confirm dedicated locator OR active cues, plus at least one metric (runtime or percentile)
  if (matched.verdict === 'accepted') {
    const hasDedicated = Boolean(
      (typeof resultEl.getAttribute === 'function' && (resultEl.getAttribute('data-e2e-locator') === 'submission-result' || resultEl.getAttribute('data-cy') === 'submission-result')) ||
      resultEl.closest?.('[data-e2e-locator="submission-result"], [data-cy="submission-result"]')
    );
    const rootTarget = (root && (root.body || root.documentElement)) || root;
    const hasActiveCues = hasDedicated || hasActiveSubmissionCues(panel) || hasActiveSubmissionCues(rootTarget);
    const hasMetrics = Boolean(details.runtime || details.runtimePercentile != null || details.memoryPercentile != null);
    if (!hasActiveCues || !hasMetrics) {
      console.debug('[LeetCode Effects DOM Fallback] Discarded unconfirmed Accepted: missing active cues or metrics in panel');
      recordPipelineStage('S5', 'dropped', {
        reason: 'DOM fallback: missing active cues or metrics in panel for Accepted result',
      });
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

  if (!container) return { runtime, runtimePercentile, memoryPercentile };

  // 1. Full text container matching (immune to React/HTML span fragmentation)
  const allText = getNodeAllText(container);

  const mFullRuntime = /Runtime[:\s]+(\d+(?:\.\d+)?\s*(?:ms|s))\b/i.exec(allText) ||
                       /(\d+(?:\.\d+)?\s*ms)\b/i.exec(allText);
  if (mFullRuntime) {
    runtime = mFullRuntime[1];
  }

  const mRunBeats = /Runtime[\s\S]*?(?:Beats|top)\s*[:\s]*(\d+(?:\.\d+)?)\s*%/i.exec(allText);
  if (mRunBeats) {
    runtimePercentile = Math.round(Number(mRunBeats[1]) * 10) / 10;
  }

  const mMemBeats = /Memory[\s\S]*?(?:Beats|top)\s*[:\s]*(\d+(?:\.\d+)?)\s*%/i.exec(allText);
  if (mMemBeats) {
    memoryPercentile = Math.round(Number(mMemBeats[1]) * 10) / 10;
  }

  // 2. Node-level fallback if full-text didn't extract all fields
  if (!runtime || runtimePercentile == null || memoryPercentile == null) {
    const textNodes = container.querySelectorAll?.('div, span, p') || [];
    for (const el of textNodes) {
      if (el.children && el.children.length > 0) continue;
      const text = el.textContent?.trim() || '';
      const parentText = el.parentElement?.textContent || '';
      const grandParentText = el.parentElement?.parentElement?.textContent || '';
      const combined = `${parentText} ${text}`;

      if (!runtime) {
        const mRuntime = /(\d+(?:\.\d+)?\s*(?:ms|s))\b/i.exec(text) ||
                         /(\d+(?:\.\d+)?\s*(?:ms|s))\b/i.exec(parentText);
        if (mRuntime && (/runtime/i.test(parentText) || /runtime/i.test(grandParentText) || /\bms\b/i.test(mRuntime[0]))) {
          runtime = mRuntime[1];
        }
      }

      const mBeats = /(?:beats|top)\s*[:\s]*(\d+(?:\.\d+)?)\s*%/i.exec(combined) ||
                     /(?:beats|top)\s*[:\s]*(\d+(?:\.\d+)?)\s*%/i.exec(grandParentText) ||
                     /(?:beats|top)\s*[:\s]*(\d+(?:\.\d+)?)\s*%/i.exec(text);
      if (mBeats) {
        const val = Math.round(Number(mBeats[1]) * 10) / 10;
        const isMemCard = /memory/i.test(parentText) && !/runtime/i.test(parentText);
        const isRunCard = /runtime/i.test(parentText) && !/memory/i.test(parentText);

        if (isMemCard) {
          if (memoryPercentile == null) memoryPercentile = val;
        } else if (isRunCard) {
          if (runtimePercentile == null) runtimePercentile = val;
        } else {
          // Order fallback: first beats is runtime, second is memory
          if (runtimePercentile == null) {
            runtimePercentile = val;
          } else if (memoryPercentile == null) {
            memoryPercentile = val;
          }
        }
      }
    }
  }

  return { runtime, runtimePercentile, memoryPercentile };
}

export function isSubmitButton(el) {
  if (!el) return false;
  let curr = el;
  for (let i = 0; i < 6 && curr && (typeof document === 'undefined' || curr !== document.body); i++) {
    if (typeof curr.getAttribute === 'function') {
      const locator = curr.getAttribute('data-e2e-locator');
      const cy = curr.getAttribute('data-cy');
      if (locator === 'console-submit-button' || cy === 'submit-code-btn') return true;
    }

    const text = (curr.textContent || '').trim();
    const aria = (typeof curr.getAttribute === 'function' ? curr.getAttribute('aria-label') : '') || '';
    const title = (typeof curr.getAttribute === 'function' ? curr.getAttribute('title') : '') || '';

    const matchesSubmit = /\bSubmit\b/i.test(text) || /\bSubmit\b/i.test(aria) || /\bSubmit\b/i.test(title);
    const matchesRun = /\bRun\b/i.test(text) || /\bRun\b/i.test(aria);

    if (matchesSubmit && !matchesRun) {
      if (text.length < 60) return true;
    }
    curr = curr.parentElement;
  }
  return false;
}

export function isRunButton(el) {
  if (!el) return false;
  let curr = el;
  for (let i = 0; i < 6 && curr && (typeof document === 'undefined' || curr !== document.body); i++) {
    if (typeof curr.getAttribute === 'function') {
      const locator = curr.getAttribute('data-e2e-locator');
      const cy = curr.getAttribute('data-cy');
      if (locator === 'console-run-button' || cy === 'run-code-btn') return true;
    }

    const text = (curr.textContent || '').trim();
    const aria = (typeof curr.getAttribute === 'function' ? curr.getAttribute('aria-label') : '') || '';
    const title = (typeof curr.getAttribute === 'function' ? curr.getAttribute('title') : '') || '';

    const matchesRun = /\bRun(\s+Code)?\b/i.test(text) || /\bRun\b/i.test(aria) || /\bRun\b/i.test(title);
    const matchesSubmit = /\bSubmit\b/i.test(text);

    if (matchesRun && !matchesSubmit) {
      if (text.length < 60) return true;
    }
    curr = curr.parentElement;
  }
  return false;
}

let activePendingSubmission = null;
let currentTryTriggerFallback = null;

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

export function armDomFallback(submissionId = null) {
  const now = Date.now();
  if (activePendingSubmission && !activePendingSubmission.handled && !activePendingSubmission.cancelled) {
    if (submissionId) activePendingSubmission.submissionId = String(submissionId);
    return;
  }
  activePendingSubmission = {
    time: now,
    submissionId: submissionId ? String(submissionId) : null,
    armedAt: now + 300,
    sawPending: false,
    handled: false,
    cancelled: false,
    timer: null,
    interval: null,
  };
  activePendingSubmission.interval = setInterval(() => {
    if (activePendingSubmission && !activePendingSubmission.handled && !activePendingSubmission.cancelled && currentTryTriggerFallback) {
      currentTryTriggerFallback();
    }
  }, 250);
}

/**
 * Initializes the DOM fallback mechanism.
 */
export function startDomFallback({ onEvent, fetchDifficulty, isHandled, markHandled, onUserSubmit = () => {} }) {
  if (typeof document === 'undefined') return () => {};

  let observer = null;

  const isSubmissionPending = () => {
    if (typeof document === 'undefined') return false;
    const buttons = document.querySelectorAll?.('button, [role="button"], div') || [];
    for (const b of buttons) {
      if (b.children?.length === 0 || b.children?.length === 1) {
        const text = (b.textContent || '').trim();
        if (/^Pending\.\.\.$/i.test(text) || /^Judging\.\.\.$/i.test(text)) {
          return true;
        }
      }
    }
    return false;
  };

  const tryTriggerFallback = async () => {
    if (!activePendingSubmission || activePendingSubmission.cancelled || activePendingSubmission.handled) {
      return;
    }
    const now = Date.now();
    const canCheckNow = Boolean(
      activePendingSubmission.sawPending ||
      activePendingSubmission.submissionId ||
      now >= activePendingSubmission.armedAt
    );
    if (!canCheckNow) return;
    if (now - activePendingSubmission.time > 60000) {
      cancelDomFallback();
      return;
    }

    // If LeetCode is actively in pending/judging state, record it and wait
    if (isSubmissionPending()) {
      activePendingSubmission.sawPending = true;
      return;
    }

    const domResult = findDomVerdict(document);
    if (!domResult) return;

    const outcome = resolveOutcome(domResult.verdict);
    if (!outcome.play) {
      console.debug('[LeetCode Effects DOM Fallback] Discarded: invalid or unknown verdict', domResult.verdict);
      return;
    }

    let id = activePendingSubmission.submissionId;
    if (!id) {
      const urlMatch = /\/submissions\/(\d+)\/?/i.exec(location.pathname);
      if (urlMatch && urlMatch[1]) {
        id = urlMatch[1];
      } else {
        id = `dom-${activePendingSubmission.time}`;
      }
    }

    if (isHandled(id) || isHandled(activePendingSubmission.time)) {
      activePendingSubmission.handled = true;
      cancelDomFallback();
      return;
    }

    activePendingSubmission.handled = true;
    markHandled(id, domResult.verdict);
    markHandled(activePendingSubmission.time, domResult.verdict);

    console.debug('[LeetCode Effects] DOM fallback confirmed for submission', id, domResult.verdict);
    recordPipelineStage('S6', 'reached', {
      details: { source: 'dom', verdict: domResult.verdict, runtime: domResult.runtime },
      submissionId: id,
    });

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

  currentTryTriggerFallback = tryTriggerFallback;

  const triggerSubmitArm = () => {
    console.debug('[LeetCode Effects] Submit action registered. Arming DOM fallback');
    onUserSubmit();
    armDomFallback();
  };

  const onDocumentClick = (e) => {
    if (!e.target) return;

    if (isRunButton(e.target)) {
      console.debug('[LeetCode Effects] Run button clicked; ignoring');
      return;
    }

    if (isSubmitButton(e.target)) {
      triggerSubmitArm();
      return;
    }

    // If user clicks on an element in the submissions list / history table,
    // cancel pending DOM fallback immediately to prevent matching old submissions
    if (e.target.closest?.('table, tbody, tr, td, .ant-table, .submissions-list, .history-list, [class*="submission-list"]')) {
      cancelDomFallback();
    }
  };

  const onDocumentKeydown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      triggerSubmitArm();
    }
  };

  document.addEventListener('click', onDocumentClick, true);
  document.addEventListener('keydown', onDocumentKeydown, true);

  if (typeof MutationObserver !== 'undefined') {
    let pendingTimeout = null;
    observer = new MutationObserver(() => {
      if (!activePendingSubmission || activePendingSubmission.handled || activePendingSubmission.cancelled) {
        return;
      }
      const now = Date.now();
      const canCheckNow = Boolean(
        activePendingSubmission.sawPending ||
        activePendingSubmission.submissionId ||
        now >= activePendingSubmission.armedAt
      );
      if (canCheckNow) {
        tryTriggerFallback();
      } else {
        if (!pendingTimeout) {
          const delay = Math.max(10, activePendingSubmission.armedAt - now + 5);
          pendingTimeout = setTimeout(() => {
            pendingTimeout = null;
            if (activePendingSubmission && !activePendingSubmission.handled && !activePendingSubmission.cancelled) {
              tryTriggerFallback();
            }
          }, delay);
        }
      }
    });

    const targetNode = document.body || document.documentElement;
    if (targetNode) {
      observer.observe(targetNode, { childList: true, subtree: true, characterData: true });
    }
  }

  return () => {
    document.removeEventListener('click', onDocumentClick, true);
    document.removeEventListener('keydown', onDocumentKeydown, true);
    cancelDomFallback();
    if (observer) observer.disconnect();
  };
}
