/**
 * Pipeline logger for LeetCode Effects.
 * Tracks submission processing across stages S0 to S12.
 * Maintains an in-memory circular buffer of the last 20 events and persists
 * them to chrome.storage.local for the options page troubleshooting UI.
 */

const MAX_HISTORY = 20;

export const PIPELINE_STAGES = {
  S0: 'Content script loaded',
  S1: 'Page hook handshake',
  S2: 'Submit action seen',
  S3: 'Check poll seen',
  S4: 'Message received by content script',
  S5: 'Submission tracking decision',
  S6: 'Strict verdict evaluation',
  S7: 'Settings check',
  S8: 'Outcome resolved',
  S9: 'Theme and voice loaders',
  S10: 'Polarity guard verification',
  S11: 'Renderer overlay attached',
  S12: 'Audio and voice played',
};

const memoryHistory = [];

if (typeof window !== 'undefined') {
  if (!Array.isArray(window.__lcEffectsPipelineHistory)) {
    window.__lcEffectsPipelineHistory = memoryHistory;
  }
}

/**
 * Records a pipeline event.
 * @param {string} stage - One of S0..S12
 * @param {'reached'|'dropped'} status - 'reached' or 'dropped'
 * @param {object} info - { reason, submissionId, details }
 */
export function recordPipelineStage(stage, status, info = {}) {
  const { reason = '', submissionId = null, details = null } = info;
  const timestamp = Date.now();
  const timeStr = new Date(timestamp).toLocaleTimeString();

  const event = {
    stage,
    stageName: PIPELINE_STAGES[stage] || stage,
    status, // 'reached' | 'dropped'
    reason: status === 'dropped' ? reason : '',
    submissionId: submissionId ? String(submissionId) : null,
    details: details ? (typeof details === 'object' ? JSON.stringify(details) : String(details)) : null,
    timestamp,
    timeStr,
  };

  // In-memory circular buffer (max 20)
  memoryHistory.push(event);
  if (memoryHistory.length > MAX_HISTORY) {
    memoryHistory.shift();
  }

  if (typeof window !== 'undefined') {
    window.__lcEffectsPipelineHistory = memoryHistory;
  }

  // Format console log
  const prefix = `[LeetCode Effects] [${stage}]`;
  const subText = submissionId ? ` [id: ${submissionId}]` : '';
  if (status === 'reached') {
    const detailMsg = reason ? `: ${reason}` : '';
    console.log(`${prefix} reached${subText}${detailMsg}`);
  } else {
    console.warn(`${prefix} dropped because ${reason}${subText}`);
  }

  // Persist to storage quietly for options page troubleshooting UI
  if (typeof chrome !== 'undefined' && chrome.storage?.local?.set) {
    try {
      chrome.storage.local.set({ recentPipelineEvents: memoryHistory.slice(-MAX_HISTORY) }, () => {
        if (chrome.runtime?.lastError) {
          // ignore context invalidation or storage errors
        }
      });
    } catch {
      // safe fallback
    }
  }

  return event;
}

export function getPipelineHistory() {
  return [...memoryHistory];
}

export function clearPipelineHistory() {
  memoryHistory.length = 0;
  if (typeof window !== 'undefined') {
    window.__lcEffectsPipelineHistory = memoryHistory;
  }
}
