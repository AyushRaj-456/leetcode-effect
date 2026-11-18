// Resolves a theme asset reference to a URL usable in <img> / <audio>.
//   "assets/images/x.png"  -> bundled extension file
//   "idb:<id>"             -> user upload stored in IndexedDB
//   "data:..."             -> inline (small) data URL
const DB_NAME = 'leetcode-effects';
const STORE = 'assets';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function putAsset(blob) {
  const id = crypto.randomUUID();
  const db = await openDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(blob, id);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
  return `idb:${id}`;
}

const urlCache = new Map();

export async function deleteAsset(ref) {
  if (!ref?.startsWith('idb:')) return;
  if (urlCache.has(ref)) {
    try {
      URL.revokeObjectURL(urlCache.get(ref));
    } catch { /* ignore */ }
    urlCache.delete(ref);
  }
  const db = await openDb();
  await new Promise((resolve) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(ref.slice(4));
    tx.oncomplete = resolve;
  });
}

export async function getAssetBlob(ref) {
  if (!ref?.startsWith('idb:')) return null;
  const db = await openDb();
  return new Promise((resolve) => {
    const req = db.transaction(STORE).objectStore(STORE).get(ref.slice(4));
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => resolve(null);
  });
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function dataUrlToBlob(dataUrl) {
  if (typeof dataUrl !== 'string' || !dataUrl.includes(',')) return null;
  const parts = dataUrl.split(',');
  const header = parts[0];
  const base64 = parts[1];
  const mime = header.match(/:(.*?);/)?.[1] || 'application/octet-stream';
  const binary = atob(base64);
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    array[i] = binary.charCodeAt(i);
  }
  return new Blob([array], { type: mime });
}

export async function resolveAssetUrl(ref) {
  if (!ref || typeof ref !== 'string') return null;
  if (urlCache.has(ref)) return urlCache.get(ref);
  let url = null;
  try {
    if (ref.startsWith('data:image/') || ref.startsWith('data:audio/')) url = ref;
    else if (ref.startsWith('idb:')) {
      const db = await openDb();
      const blob = await new Promise((resolve) => {
        const req = db.transaction(STORE).objectStore(STORE).get(ref.slice(4));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      });
      if (blob) url = URL.createObjectURL(blob);
    } else if (ref.startsWith('assets/')) {
      url = chrome.runtime.getURL(ref);
    }
  } catch {
    return null;
  }
  if (url) urlCache.set(ref, url);
  return url;
}

const DRAFT_KEY = 'voice_recorder_draft';

export async function saveVoiceDraft(draft) {
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(draft, DRAFT_KEY);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}

export async function loadVoiceDraft() {
  try {
    const db = await openDb();
    return new Promise((resolve) => {
      const req = db.transaction(STORE).objectStore(STORE).get(DRAFT_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function clearVoiceDraft() {
  try {
    const db = await openDb();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(DRAFT_KEY);
      tx.oncomplete = resolve;
      tx.onerror = () => resolve();
    });
    return true;
  } catch {
    return false;
  }
}

