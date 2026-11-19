import { openShareModal } from '../share/modal.js';

let activeToastHost = null;
let toastTimeout = null;
let activeSubmissionId = null;

export function dismissShareToast() {
  if (toastTimeout) {
    clearTimeout(toastTimeout);
    toastTimeout = null;
  }
  if (activeToastHost) {
    try {
      activeToastHost.remove();
    } catch { /* ignore */ }
    activeToastHost = null;
  }
  activeSubmissionId = null;
}

export function getActiveToastSubmissionId() {
  return activeSubmissionId;
}

export function showShareToast(theme, view, settings, submissionId = null) {
  // Always dismiss any existing toast first
  dismissShareToast();

  const parent = document.body || document.documentElement;
  if (!parent) return;

  activeSubmissionId = submissionId ? String(submissionId) : null;

  activeToastHost = document.createElement('div');
  activeToastHost.id = 'leetcode-effects-share-host';
  activeToastHost.style.cssText = 'position:fixed;bottom:24px;left:24px;z-index:2147483646;pointer-events:none;';

  const shadow = activeToastHost.attachShadow({ mode: 'closed' });

  const style = document.createElement('style');
  style.textContent = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    .share-pill {
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: #15161c;
      color: #f1efe8;
      border: 2px solid #f1efe8;
      border-radius: 999px;
      box-shadow: 3px 3px 0 #000;
      padding: 6px 14px;
      font: 800 13px system-ui, -apple-system, sans-serif;
      animation: popIn 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28) both;
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .share-pill:hover {
      transform: translateY(-2px);
      box-shadow: 4px 4px 0 #000;
    }
    .pill-label {
      color: #f1efe8;
      font-size: 12px;
      letter-spacing: .02em;
    }
    .share-btn {
      background: #1f4bff;
      color: #ffffff;
      border: 1px solid #f1efe8;
      border-radius: 999px;
      padding: 4px 10px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
      transition: background 0.1s ease;
    }
    .share-btn:hover {
      background: #3861ff;
    }
    .dismiss-btn {
      background: none;
      border: none;
      color: #8f92a3;
      font-size: 14px;
      cursor: pointer;
      padding: 2px 4px;
      line-height: 1;
    }
    .dismiss-btn:hover {
      color: #ffffff;
    }
    @keyframes popIn {
      from { opacity: 0; transform: translateY(14px) scale(0.92); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
  `;

  const pill = document.createElement('div');
  pill.className = 'share-pill';
  pill.setAttribute('role', 'status');

  const label = document.createElement('span');
  label.className = 'pill-label';
  label.textContent = 'Solved!';

  const btnShare = document.createElement('button');
  btnShare.type = 'button';
  btnShare.className = 'share-btn';
  btnShare.textContent = 'Share Win';

  const btnDismiss = document.createElement('button');
  btnDismiss.type = 'button';
  btnDismiss.className = 'dismiss-btn';
  btnDismiss.textContent = '✕';
  btnDismiss.title = 'Dismiss';

  pill.append(label, btnShare, btnDismiss);
  shadow.append(style, pill);
  parent.appendChild(activeToastHost);

  btnDismiss.addEventListener('click', dismissShareToast);

  btnShare.addEventListener('click', () => {
    dismissShareToast();
    openShareModal({
      theme,
      view,
      settings,
      container: document.body || document.documentElement,
      onClose: () => {},
    });
  });

  // Auto-dismiss after at most 10 seconds if not clicked
  toastTimeout = setTimeout(dismissShareToast, 10000);
}
