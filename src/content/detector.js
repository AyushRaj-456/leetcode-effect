import { MSG_SOURCE } from '../shared/constants.js';
import { getSlug, isRunCode, normalizeSubmission } from './parse.js';
import { startDomFallback, cancelDomFallback, armDomFallback, isSubmitButton } from './dom-fallback.js';
import { dismissShareToast } from './share-toast.js';
import { stopAudio } from './audio.js';
import { dismissOverlay } from './renderer.js';
import { recordPipelineStage } from '../shared/pipeline-logger.js';

export { getSlug, normalizeSubmission };

export const seenSubmissionIds = new Set();
export const difficultyCache = new Map();
export const submissionStates = new Map(); // id -> { state: 'pending' | 'resolved', verdict: string, timestamp: number }
export const registeredSubmitIds = new Set(); // IDs returned from submit response (signal a)
export const polledSubmissions = new Map(); // id -> { sawPending: boolean, count: number, firstSeen: number } (signal b)

let lastHandledTimestamp = 0;
let lastSubmitActionTimestamp = 0; // timestamp of user submit action (signal c)
export const activePendingSubmissions = new Map(); // id -> { initiatedAt: number, resolved: boolean }
const unassignedSubmitTimestamps = []; // FIFO queue of submit action timestamps (click or Ctrl+Enter)
let currentTrackedSlug = typeof location !== 'undefined' ? getSlug(location.pathname) : null;

export function getActivePendingSubmission(id = null) {
  if (id != null) return activePendingSubmissions.get(String(id)) || null;
  if (activePendingSubmissions.size > 0) return activePendingSubmissions.values().next().value;
  return null;
}

export function recordUserSubmitAction(subId = null) {
  const now = Date.now();
  lastSubmitActionTimestamp = now;
  if (subId) {
    const sId = String(subId);
    activePendingSubmissions.set(sId, { initiatedAt: now, resolved: false });
  } else {
    unassignedSubmitTimestamps.push(now);
    while (unassignedSubmitTimestamps.length > 5) {
      unassignedSubmitTimestamps.shift();
    }
  }
  recordPipelineStage('S2', 'reached', { details: 'User submit action registered' });
}

export function resetSubmissionTracking() {
  submissionStates.clear();
  seenSubmissionIds.clear();
  registeredSubmitIds.clear();
  polledSubmissions.clear();
  activePendingSubmissions.clear();
  unassignedSubmitTimestamps.length = 0;
  lastHandledTimestamp = 0;
  lastSubmitActionTimestamp = 0;
  cancelDomFallback();
  dismissShareToast();
  try { dismissOverlay(); } catch { /* ignore */ }
  try { stopAudio(); } catch { /* ignore */ }

  // Sync reset to page hook in MAIN world
  if (typeof window !== 'undefined') {
    window.postMessage({
      source: MSG_SOURCE,
      type: 'reset-tracking',
      timestamp: Date.now(),
    }, '*');
  }
  console.debug('[LeetCode Effects] Submission tracking and active effects reset');
}

export function isHandled(idOrTime) {
  if (idOrTime != null) {
    const sId = String(idOrTime);
    if (seenSubmissionIds.has(sId)) return true;
    const entry = submissionStates.get(sId);
    if (entry && entry.state === 'resolved') return true;
  }
  if (typeof idOrTime === 'number' && idOrTime > 1600000000000 && Math.abs(idOrTime - lastHandledTimestamp) < 2000) {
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
  let hookHandshakeReceived = false;

  const onUserSubmit = (subId = null) => {
    recordUserSubmitAction();
    armDomFallback(subId);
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

  // Listen for clicks on submit button and Ctrl+Enter keyboard shortcuts in content script
  let onDocClick = null;
  let onDocKeydown = null;
  if (typeof document !== 'undefined') {
    onDocClick = (e) => {
      if (e.target && isSubmitButton(e.target)) {
        onUserSubmit();
      }
    };
    onDocKeydown = (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        onUserSubmit();
      }
    };
    document.addEventListener('click', onDocClick, true);
    document.addEventListener('keydown', onDocKeydown, true);
  }

  // Watch for SPA navigation
  let lastPathname = typeof location !== 'undefined' ? location.pathname : '';
  const navCheckInterval = setInterval(() => {
    if (typeof location === 'undefined') return;
    if (location.pathname !== lastPathname) {
      lastPathname = location.pathname;
      const newSlug = getSlug(location.pathname);
      if (newSlug && newSlug !== currentTrackedSlug) {
        currentTrackedSlug = newSlug;
        console.debug('[LeetCode Effects] SPA navigation detected. Resetting submission tracking.');
        resetSubmissionTracking();
      }
    }
  }, 400);

  // Send handshake ping to page hook
  const pingHook = () => {
    if (typeof window !== 'undefined') {
      window.postMessage({
        source: MSG_SOURCE,
        type: 'page-hook-ping',
        timestamp: Date.now(),
      }, '*');
    }
  };
  pingHook();

  const handshakeTimer = setTimeout(() => {
    if (!hookHandshakeReceived) {
      recordPipelineStage('S1', 'dropped', { reason: 'page hook handshake missing after 3000ms. Page may need a refresh.' });
    }
  }, 3000);

  // Listen for network messages from page-hook.js
  const onMessage = async (e) => {
    if (e.source !== window) return;
    if (typeof location !== 'undefined' && location.origin && e.origin && e.origin !== 'null' && e.origin !== location.origin) return;

    const msg = e.data;
    if (!msg || msg.source !== MSG_SOURCE) return;

    // S1: Handshake
    if (msg.type === 'page-hook-installed' || msg.type === 'page-hook-pong') {
      if (!hookHandshakeReceived) {
        hookHandshakeReceived = true;
        clearTimeout(handshakeTimer);
        recordPipelineStage('S1', 'reached', { details: 'Page hook handshake confirmed' });
      }
      return;
    }

    // User submit action signaled from MAIN world hook
    if (msg.type === 'user-submit-action') {
      onUserSubmit();
      return;
    }

    // S2: Submit response registered
    if (msg.type === 'submission-created') {
      const id = String(msg.id);
      registeredSubmitIds.add(id);
      submissionStates.set(id, { state: 'pending', timestamp: Date.now() });

      const initTime = unassignedSubmitTimestamps.shift() || Date.now();
      activePendingSubmissions.set(id, {
        initiatedAt: initTime,
        resolved: false,
      });

      recordPipelineStage('S2', 'reached', { details: 'Submit response created submission ID', submissionId: id });
      armDomFallback(id);
      return;
    }

    // S3: Check poll seen
    if (msg.type === 'submission-check') {
      const id = String(msg.id);
      recordPipelineStage('S3', 'reached', { details: { state: msg.state }, submissionId: id });

      if (msg.state === 'PENDING' || msg.state === 'STARTED') {
        const entry = polledSubmissions.get(id) || { sawPending: false, count: 0, firstSeen: Date.now() };
        entry.sawPending = true;
        entry.count += 1;
        polledSubmissions.set(id, entry);
        return;
      }
      // If it's not SUCCESS, wait for next poll
      if (msg.state !== 'SUCCESS') {
        return;
      }
    }

    // S4: Submission result
    if (msg.type !== 'submission-result' && (msg.type !== 'submission-check' || msg.state !== 'SUCCESS')) {
      return;
    }

    const id = String(msg.id);
    recordPipelineStage('S4', 'reached', { details: { state: msg.data?.state || msg.state }, submissionId: id });

    // Ignore run code
    if (isRunCode(id)) {
      recordPipelineStage('S5', 'dropped', { reason: 'runcode test execution ignored', submissionId: id });
      return;
    }

    // One verdict per submission, locked
    const existing = submissionStates.get(id);
    if (existing && existing.state === 'resolved') {
      recordPipelineStage('S5', 'dropped', { reason: `submission already resolved and locked (${existing.verdict})`, submissionId: id });
      return;
    }
    if (seenSubmissionIds.has(id)) {
      recordPipelineStage('S5', 'dropped', { reason: 'submission already handled in seen IDs', submissionId: id });
      return;
    }

    // S5: Strict submission verification:
    // Result MUST be tied to a fresh, user-initiated submission action!
    const now = Date.now();
    const pendingEntry = activePendingSubmissions.get(id);
    const isPendingForId = Boolean(pendingEntry && !pendingEntry.resolved && (now - pendingEntry.initiatedAt <= 90000));
    const hasUnassignedSubmit = unassignedSubmitTimestamps.length > 0 && (now - unassignedSubmitTimestamps[0] <= 90000);

    const signalA = Boolean(isPendingForId || (registeredSubmitIds.has(id) && (msg.inSession === true || existing?.state === 'pending')));
    const signalB = polledSubmissions.get(id)?.sawPending === true;
    const signalC = Boolean(isPendingForId || hasUnassignedSubmit);

    if (!signalA && !signalB && !signalC) {
      recordPipelineStage('S5', 'dropped', {
        reason: 'untracked foreign submission (no submit POST, no prior PENDING/STARTED, no recent Submit action)',
        submissionId: id,
      });
      return;
    }

    const matchedSignals = [];
    if (signalA) matchedSignals.push('submit-registered');
    if (signalB) matchedSignals.push('saw-pending');
    if (signalC) matchedSignals.push('recent-submit-click');

    recordPipelineStage('S5', 'reached', {
      details: { signals: matchedSignals.join('+') },
      submissionId: id,
    });

    // Cancel pending DOM fallback immediately: network check has arrived!
    if (activePendingSubmissions.size <= 1) {
      cancelDomFallback();
    }

    // Read slug dynamically at event time with robust fallbacks
    let slug = getSlug(typeof location !== 'undefined' ? location.pathname : '');
    if (!slug && msg.data?.question?.titleSlug) {
      slug = msg.data.question.titleSlug;
    }
    if (!slug && msg.data?.slug) {
      slug = msg.data.slug;
    }
    if (!slug && typeof document !== 'undefined') {
      const link = document.querySelector('a[href*="/problems/"]');
      if (link) slug = getSlug(link.getAttribute('href'));
    }
    if (!slug) slug = 'unknown-problem';

    const difficulty = await fetchDifficulty(slug);
    const event = normalizeSubmission(id, msg.data, {
      slug,
      difficulty,
      search: typeof location !== 'undefined' ? location.search : '',
      pathname: typeof location !== 'undefined' ? location.pathname : '',
    });

    event.source = 'network';

    // S6: Golden rule: if verdict is unknown, play nothing
    if (event.verdict === 'unknown') {
      recordPipelineStage('S6', 'dropped', {
        reason: 'strict verdict yielded unknown or conflicting payload',
        submissionId: id,
        details: msg.data,
      });
      markHandled(id, 'unknown');
      return;
    }

    // Lock verdict for this submission ID
    recordPipelineStage('S6', 'reached', { details: { verdict: event.verdict }, submissionId: id });
    markHandled(id, event.verdict);
    if (pendingEntry) {
      pendingEntry.resolved = true;
      activePendingSubmissions.delete(id);
    }
    if (activePendingSubmissions.size === 0) {
      cancelDomFallback();
    }
    console.debug(`[LeetCode Effects] Confirmed ${event.verdict} for submission ${id}`);

    onEvent(event);
  };

  window.addEventListener('message', onMessage);

  // Watch for BFCache page restoration
  const onPageShow = (e) => {
    if (e.persisted) {
      console.debug('[LeetCode Effects] Page restored from BFCache. Resetting submission tracking.');
      resetSubmissionTracking();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('pageshow', onPageShow);
  }

  return () => {
    window.removeEventListener('message', onMessage);
    if (typeof window !== 'undefined') {
      window.removeEventListener('pageshow', onPageShow);
    }
    if (onDocClick) document.removeEventListener('click', onDocClick, true);
    if (onDocKeydown) document.removeEventListener('keydown', onDocKeydown, true);
    clearInterval(navCheckInterval);
    clearTimeout(handshakeTimer);
    stopDomFallback();
  };
}
