import { MSG_SOURCE } from '../shared/constants.js';
import { getSlug, isRunCode, normalizeSubmission } from './parse.js';
import { startDomFallback } from './dom-fallback.js';

export { getSlug, normalizeSubmission };

export const seenSubmissionIds = new Set();
export const difficultyCache = new Map();

let lastHandledTimestamp = 0;

export function isHandled(idOrTime) {
  if (idOrTime != null && seenSubmissionIds.has(String(idOrTime))) return true;
  // Deduping window: if a submission was handled in the last 2000ms, prevent duplicate trigger
  if (typeof idOrTime === 'number' && Math.abs(idOrTime - lastHandledTimestamp) < 2000) return true;
  return false;
}

export function markHandled(idOrTime) {
  if (idOrTime != null) seenSubmissionIds.add(String(idOrTime));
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
  // Start the DOM fallback observer
  const stopDomFallback = startDomFallback({
    onEvent,
    fetchDifficulty,
    isHandled,
    markHandled,
  });

  // Listen for /submissions/detail/<id>/check/ messages from page-hook.js
  const onMessage = async (e) => {
    if (e.source !== window) return;
    if (typeof location !== 'undefined' && e.origin !== location.origin) return;

    const msg = e.data;
    if (!msg || msg.source !== MSG_SOURCE || msg.type !== 'submission-result') return;

    const id = String(msg.id);
    if (isRunCode(id)) {
      console.debug('[LeetCode Effects] Run code event ignored:', id);
      return;
    }

    if (isHandled(id)) {
      console.debug('[LeetCode Effects] Submission already handled; ignoring duplicate:', id);
      return;
    }
    markHandled(id);

    console.debug('[LeetCode Effects] Network submission event received:', id);

    // Read slug dynamically at event time (handles SPA navigation)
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

    onEvent(event);
  };

  window.addEventListener('message', onMessage);

  return () => {
    window.removeEventListener('message', onMessage);
    stopDomFallback();
  };
}
