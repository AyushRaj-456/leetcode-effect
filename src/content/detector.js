import { MSG_SOURCE } from '../shared/constants.js';
import { getSlug, isRunCode, normalizeSubmission } from './parse.js';
import { startDomFallback, cancelDomFallback } from './dom-fallback.js';
import { dismissShareToast } from './share-toast.js';
import { stopAudio } from './audio.js';
import { dismissOverlay } from './renderer.js';

export { getSlug, normalizeSubmission };

export const seenSubmissionIds = new Set();
export const difficultyCache = new Map();
export const submissionStates = new Map(); // id -> { state: 'pending' | 'resolved', verdict: string, timestamp: number }

let lastHandledTimestamp = 0;
let currentTrackedSlug = typeof location !== 'undefined' ? getSlug(location.pathname) : null;

export function resetSubmissionTracking() {
  submissionStates.clear();
  seenSubmissionIds.clear();
  lastHandledTimestamp = 0;
  cancelDomFallback();
  dismissShareToast();
  try { dismissOverlay(); } catch { /* ignore */ }
  try { stopAudio(); } catch { /* ignore */ }
  console.debug('[LeetCode Effects] Submission tracking and active effects reset');
}

export function isHandled(idOrTime) {
  if (idOrTime != null) {
    const sId = String(idOrTime);
    if (seenSubmissionIds.has(sId)) return true;
    const entry = submissionStates.get(sId);
    if (entry && entry.state === 'resolved') return true;
  }
  if (typeof idOrTime === 'number' && Math.abs(idOrTime - lastHandledTimestamp) < 2000) {
    return true;
  }
  return false;
}

export function markHandled(idOrTime, verdict = 'resolved') {
  if (idOrTime != null) {
    const sId = String(idOrTime);
    seenSubmissionIds.add(sId);
    submissionStates.set(sId, {
      state: 'resolved',
      verdict,
      timestamp: Date.now(),
    });
  }
  lastHandledTimestamp = Date.now();
  if (seenSubmissionIds.size > 500) {
    const first = seenSubmissionIds.values().next().value;
    seenSubmissionIds.delete(first);
  }
}

/**
 * Robust difficulty fetcher:
 * 1. Cache per slug
 * 2. LeetCode GraphQL fetch with 3-second abort timeout
 * 3. DOM fallback searching for difficulty tags
 * 4. Default to 'Medium'
 */
export async function fetchDifficulty(slug) {
  if (!slug) return 'Medium';
  if (difficultyCache.has(slug)) return difficultyCache.get(slug);

  let difficulty = null;

  // 1. Try GraphQL with a 3-second timeout
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const graphqlUrl = (typeof location !== 'undefined' && (location.hostname === 'localhost' || location.hostname === '127.0.0.1'))
      ? `${location.origin}/graphql`
      : 'https://leetcode.com/graphql';
    const res = await fetch(graphqlUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        query: 'query q($titleSlug: String!){ question(titleSlug:$titleSlug){ difficulty title } }',
        variables: { titleSlug: slug },
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      difficulty = data?.data?.question?.difficulty || null;
    }
  } catch {
    clearTimeout(timer);
    console.debug('[LeetCode Effects] GraphQL difficulty fetch failed or timed out; trying DOM');
  }

  // 2. DOM fallback
  if (!difficulty && typeof document !== 'undefined') {
    const badge = document.querySelector?.('[data-difficulty], .text-difficulty-easy, .text-difficulty-medium, .text-difficulty-hard');
    if (badge) {
      const text = badge.getAttribute?.('data-difficulty') || badge.textContent?.trim();
      const m = /^(Easy|Medium|Hard)$/i.exec(text || '');
      if (m) difficulty = m[1][0].toUpperCase() + m[1].slice(1).toLowerCase();
    }
    if (!difficulty) {
      const leaf = [...(document.querySelectorAll?.('div,span,p') || [])].find(
        (n) => /^(Easy|Medium|Hard)$/.test(n.textContent?.trim() || '') && n.children.length === 0,
      );
      if (leaf) difficulty = leaf.textContent?.trim() || null;
    }
  }

  difficulty ||= 'Medium';
  difficultyCache.set(slug, difficulty);
  console.debug(`[LeetCode Effects] Difficulty for '${slug}':`, difficulty);
  return difficulty;
}

/**
 * Starts detection: listens for page hook network messages and starts the DOM fallback.
 */
export function startDetector(onEvent) {
  const onUserSubmit = () => {
    // New Submit click cancels previous overlay, sound, voice, share prompt and fallback timers
    cancelDomFallback();
    dismissShareToast();
    try { dismissOverlay(); } catch { /* ignore */ }
    try { stopAudio(); } catch { /* ignore */ }
  };

  // Start the DOM fallback observer
  const stopDomFallback = startDomFallback({
    onEvent: (event) => {
      if (!event || event.verdict === 'unknown') return;
      onEvent(event);
    },
    fetchDifficulty,
    isHandled,
    markHandled,
    onUserSubmit,
  });

  // Watch for SPA navigation
  let lastPathname = typeof location !== 'undefined' ? location.pathname : '';
  const navCheckInterval = setInterval(() => {
    if (typeof location === 'undefined') return;
    if (location.pathname !== lastPathname) {
      lastPathname = location.pathname;
      const newSlug = getSlug(location.pathname);
      if (newSlug !== currentTrackedSlug) {
        currentTrackedSlug = newSlug;
        console.debug('[LeetCode Effects] SPA navigation detected. Resetting submission tracking.');
        resetSubmissionTracking();
      }
    }
  }, 500);

  // Listen for /submissions/detail/<id>/check/ messages from page-hook.js
  const onMessage = async (e) => {
    if (e.source !== window) return;
    if (typeof location !== 'undefined' && e.origin !== location.origin) return;

    const msg = e.data;
    if (!msg || msg.source !== MSG_SOURCE) return;

    // Hook notification: new submission created in this session
    if (msg.type === 'submission-created') {
      const id = String(msg.id);
      submissionStates.set(id, { state: 'pending', timestamp: Date.now() });
      onUserSubmit();
      return;
    }

    if (msg.type !== 'submission-result') return;

    const id = String(msg.id);
    if (isRunCode(id)) {
      console.debug('[LeetCode Effects] Run code event ignored:', id);
      return;
    }

    // One verdict per submission, locked
    const existing = submissionStates.get(id);
    if (existing && existing.state === 'resolved') {
      console.debug('[LeetCode Effects] Submission already resolved and locked; ignoring signal:', id, existing.verdict);
      return;
    }
    if (seenSubmissionIds.has(id)) {
      console.debug('[LeetCode Effects] Submission already handled in seen IDs:', id);
      return;
    }

    // Cancel pending DOM fallback immediately: network check has arrived!
    cancelDomFallback();

    // Read slug dynamically at event time
    const slug = getSlug(typeof location !== 'undefined' ? location.pathname : '');
    if (!slug) {
      console.debug('[LeetCode Effects] Could not extract slug for submission:', id);
      return;
    }

    const difficulty = await fetchDifficulty(slug);
    const event = normalizeSubmission(id, msg.data, {
      slug,
      difficulty,
      search: typeof location !== 'undefined' ? location.search : '',
      pathname: typeof location !== 'undefined' ? location.pathname : '',
    });

    event.source = 'network';

    // Golden rule: if verdict is unknown, log debug warning and play nothing
    if (event.verdict === 'unknown') {
      console.debug('[LeetCode Effects] Network event yielded unknown verdict; playing nothing', id, msg.data);
      markHandled(id, 'unknown');
      return;
    }

    // Lock verdict for this submission ID
    markHandled(id, event.verdict);
    console.debug(`[LeetCode Effects] Confirmed ${event.verdict} for submission ${id}`);

    onEvent(event);
  };

  window.addEventListener('message', onMessage);

  return () => {
    window.removeEventListener('message', onMessage);
    clearInterval(navCheckInterval);
    stopDomFallback();
  };
}
