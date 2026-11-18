import {
  computeCardLayout,
  renderCardToCanvas,
  canvasToBlob,
  downloadBlob,
  copyCardToClipboard,
} from './card.js';
import { resolveAssetUrl } from '../shared/assets.js';
import { saveSettings } from '../shared/storage.js';

async function tryLoadImage(src) {
  if (!src || typeof Image === 'undefined') return null;
  const url = await resolveAssetUrl(src);
  if (!url) return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

/**
 * Opens an interactive share modal with canvas preview, copy, download, and privacy toggle.
 */
export async function openShareModal(options = {}) {
  const {
    theme = {},
    view = {},
    settings = {},
    container = document.body,
    onClose = () => {},
  } = options;

  let currentSettings = { ...settings };
  const loadedImage = await tryLoadImage(theme.accepted?.strip?.image?.src || theme.strip?.image?.src);

  // Overlay container
  const overlay = document.createElement('div');
  overlay.className = 'share-modal-overlay';
  overlay.style.cssText = `
    position: fixed; inset: 0; z-index: 2147483647;
    background: rgba(0, 0, 0, 0.75); backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center;
    padding: 16px; box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif;
    pointer-events: auto !important;
  `;

  // Modal Dialog
  const dialog = document.createElement('div');
  dialog.className = 'share-modal-dialog';
  dialog.setAttribute('tabindex', '-1');
  dialog.style.cssText = `
    background: #15161c; color: #f1efe8;
    border: 3px solid #f1efe8; box-shadow: 8px 8px 0 #000;
    width: 100%; max-width: 680px; max-height: 90vh;
    display: flex; flex-direction: column; overflow: hidden;
    border-radius: 4px; box-sizing: border-box;
    pointer-events: auto !important; outline: none;
  `;

  // Header
  const header = document.createElement('div');
  header.style.cssText = `
    display: flex; justify-content: space-between; align-items: center;
    padding: 12px 18px; border-bottom: 2px solid #282a36; background: #1c1d26;
  `;
  const titleWrap = document.createElement('div');
  const h = document.createElement('h3');
  h.textContent = 'Share Victory Card';
  h.style.cssText = 'margin:0;font-size:18px;font-weight:900;letter-spacing:.02em;text-transform:uppercase;';
  const subtitle = document.createElement('p');
  subtitle.textContent = '1200x630 PNG · No usernames or personal code';
  subtitle.style.cssText = 'margin:2px 0 0;font-size:11px;color:#8f92a3;';
  titleWrap.append(h, subtitle);

  const btnClose = document.createElement('button');
  btnClose.type = 'button';
  btnClose.textContent = '✕';
  btnClose.setAttribute('aria-label', 'Close dialog');
  btnClose.style.cssText = `
    background: none; border: none; color: #f1efe8; font-size: 20px;
    font-weight: bold; cursor: pointer; padding: 4px 8px; line-height: 1;
  `;
  header.append(titleWrap, btnClose);

  // Body
  const body = document.createElement('div');
  body.style.cssText = 'padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px;';

  // Privacy Toggle
  const toggleRow = document.createElement('label');
  toggleRow.style.cssText = `
    display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700;
    cursor: pointer; user-select: none;
  `;
  const chkHide = document.createElement('input');
  chkHide.type = 'checkbox';
  chkHide.checked = !!currentSettings.hideProblemName;
  const chkLabel = document.createElement('span');
  chkLabel.textContent = 'Hide problem name (Privacy Mode)';
  toggleRow.append(chkHide, chkLabel);

  // Card Preview image container
  const previewBox = document.createElement('div');
  previewBox.style.cssText = `
    background: #090a0f; border: 2px solid #282a36; border-radius: 4px;
    display: flex; justify-content: center; align-items: center; overflow: hidden;
    box-shadow: inset 0 2px 8px rgba(0,0,0,0.6);
  `;
  const previewImg = document.createElement('img');
  previewImg.alt = 'Share card preview';
  previewImg.style.cssText = 'width: 100%; height: auto; display: block; border-radius: 2px;';
  previewBox.appendChild(previewImg);

  // Status banner
  const statusBanner = document.createElement('div');
  statusBanner.style.cssText = `
    display: none; padding: 8px 12px; font-size: 12px; font-weight: 700;
    border-radius: 3px; text-align: center;
  `;

  body.append(toggleRow, previewBox, statusBanner);

  // Footer Actions
  const footer = document.createElement('div');
  footer.style.cssText = `
    display: flex; justify-content: flex-end; align-items: center; gap: 10px;
    padding: 12px 18px; border-top: 2px solid #282a36; background: #1c1d26;
  `;

  const btnCopy = document.createElement('button');
  btnCopy.type = 'button';
  btnCopy.textContent = 'Copy Image';
  btnCopy.style.cssText = `
    background: #1f4bff; color: #fff; border: 2px solid #f1efe8;
    padding: 8px 16px; font-size: 13px; font-weight: 800; cursor: pointer;
    box-shadow: 2px 2px 0 #000; border-radius: 2px;
  `;

  const btnDownload = document.createElement('button');
  btnDownload.type = 'button';
  btnDownload.textContent = 'Download PNG';
  btnDownload.style.cssText = `
    background: #2a2d3d; color: #f1efe8; border: 2px solid #f1efe8;
    padding: 8px 16px; font-size: 13px; font-weight: 800; cursor: pointer;
    box-shadow: 2px 2px 0 #000; border-radius: 2px;
  `;

  footer.append(btnDownload, btnCopy);
  dialog.append(header, body, footer);
  overlay.appendChild(dialog);
  container.appendChild(overlay);

  // Set focus to the modal dialog for accessibility and keyboard handling
  try {
    dialog.focus();
  } catch {
    // ignore
  }

  let currentBlob = null;
  let currentObjectUrl = null;
  const slug = view.slug || 'problem';
  const filename = `leetcode-${slug}-win.png`;

  async function updatePreview() {
    const layout = computeCardLayout({
      theme,
      view,
      settings: currentSettings,
    });
    const canvas = document.createElement('canvas');
    renderCardToCanvas(layout, canvas, loadedImage);
    currentBlob = await canvasToBlob(canvas);
    if (currentBlob) {
      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl);
      }
      currentObjectUrl = URL.createObjectURL(currentBlob);
      previewImg.src = currentObjectUrl;
    }
  }

  await updatePreview();

  function showStatus(text, isError = false) {
    statusBanner.style.display = 'block';
    statusBanner.textContent = text;
    statusBanner.style.background = isError ? '#ff375f' : '#00b8a3';
    statusBanner.style.color = '#fff';
    setTimeout(() => {
      statusBanner.style.display = 'none';
    }, 4000);
  }

  chkHide.addEventListener('change', async (e) => {
    currentSettings.hideProblemName = e.target.checked;
    try {
      await saveSettings({ hideProblemName: e.target.checked });
    } catch {
      // ignore
    }
    await updatePreview();
  });

  btnCopy.addEventListener('click', async () => {
    if (!currentBlob) return;
    btnCopy.disabled = true;
    const res = await copyCardToClipboard(currentBlob, filename);
    btnCopy.disabled = false;
    if (res.method === 'clipboard') {
      showStatus('Copied image to clipboard!');
    } else {
      showStatus('Saved PNG to downloads (clipboard unavailable)');
    }
  });

  btnDownload.addEventListener('click', () => {
    if (!currentBlob) return;
    downloadBlob(currentBlob, filename);
    showStatus('Downloaded PNG!');
  });

  function close() {
    window.removeEventListener('keydown', onKeyDown, true);
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }
    overlay.remove();
    onClose();
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  }

  btnClose.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    close();
  });
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  });
  window.addEventListener('keydown', onKeyDown, true);

  return { close };
}
