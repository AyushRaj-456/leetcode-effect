import { STATUS_CODE_TO_VERDICT, VERDICTS } from '../shared/constants.js';
import { resolveStrictVerdict, KNOWN_VERDICTS } from './verdict.js';

export { resolveStrictVerdict, KNOWN_VERDICTS };

const VERDICT_TEXT_MAP = {
  accepted: 'accepted',
  'wrong answer': 'wrong_answer',
  'memory limit exceeded': 'memory_limit',
  'output limit exceeded': 'output_limit',
  'time limit exceeded': 'time_limit',
  'runtime error': 'runtime_error',
  'compile error': 'compile_error',
};

/**
 * Extracts problem slug from a URL pathname.
 * Handles /problems/<slug>/, /problems/<slug>/description/, /problems/<slug>/submissions/,
 * and /contest/<contest-id>/problems/<slug>/.
 */
export function getSlug(pathname = (typeof location !== 'undefined' ? location.pathname : '')) {
  if (!pathname || typeof pathname !== 'string') return null;
  const m = /\/problems\/([^/?#]+)/i.exec(pathname);
  return m ? m[1] : null;
}

export function isDaily(search = (typeof location !== 'undefined' ? location.search : '')) {
  if (!search) return false;
  const params = typeof search === 'string' ? new URLSearchParams(search) : search;
  return params.get('envType') === 'daily-question';
}

export function isContest(pathname = (typeof location !== 'undefined' ? location.pathname : '')) {
  return typeof pathname === 'string' && pathname.startsWith('/contest/');
}

export function isRunCode(id) {
  if (!id) return false;
  return String(id).toLowerCase().startsWith('runcode');
}

export function parsePercentile(v) {
  if (typeof v === 'number' && Number.isFinite(v)) {
    return Math.round(v * 10) / 10;
  }
  return null;
}

export function parseRuntime(r) {
  if (typeof r === 'string' && r !== 'N/A' && r.trim().length > 0) {
    return r.trim();
  }
  return null;
}

/**
 * Strict resolution: returns verdict and label.
 * NEVER defaults to wrong_answer or accepted. Returns 'unknown' if not definitively known.
 */
export function resolveVerdict(statusCodeOrMsg, fullPayload = null) {
  if (fullPayload && typeof fullPayload === 'object') {
    const verdict = resolveStrictVerdict(fullPayload);
    if (verdict !== 'unknown' && VERDICTS[verdict]) {
      return { verdict, verdictLabel: VERDICTS[verdict].label };
    }
    return { verdict: 'unknown', verdictLabel: 'UNKNOWN' };
  }

  if (statusCodeOrMsg != null && typeof statusCodeOrMsg === 'object') {
    const verdict = resolveStrictVerdict(statusCodeOrMsg);
    if (verdict !== 'unknown' && VERDICTS[verdict]) {
      return { verdict, verdictLabel: VERDICTS[verdict].label };
    }
    return { verdict: 'unknown', verdictLabel: 'UNKNOWN' };
  }

  if (statusCodeOrMsg != null && STATUS_CODE_TO_VERDICT[statusCodeOrMsg]) {
    const verdict = STATUS_CODE_TO_VERDICT[statusCodeOrMsg];
    return {
      verdict,
      verdictLabel: VERDICTS[verdict]?.label ?? 'RESULT',
    };
  }

  if (typeof statusCodeOrMsg === 'string') {
    const key = statusCodeOrMsg.trim().toLowerCase();
    const mapped = VERDICT_TEXT_MAP[key];
    if (mapped && VERDICTS[mapped]) {
      return {
        verdict: mapped,
        verdictLabel: VERDICTS[mapped].label,
      };
    }
  }

  // Golden rule: NO default fallback. If unknown, return unknown.
  return {
    verdict: 'unknown',
    verdictLabel: 'UNKNOWN',
  };
}

/**
 * Pure parser: converts raw check JSON response into a normalized submission event.
 */
export function normalizeSubmission(id, d = {}, { slug, difficulty, search = '', pathname = '', timestamp = Date.now() } = {}) {
  const strictVerdict = resolveStrictVerdict(d);
  const verdict = strictVerdict !== 'unknown' ? strictVerdict : 'unknown';
  const verdictLabel = VERDICTS[verdict]?.label || 'UNKNOWN';

  const runtime = parseRuntime(d.status_runtime);
  const runtimePercentile = parsePercentile(d.runtime_percentile);
  const memoryPercentile = parsePercentile(d.memory_percentile);
  const daily = isDaily(search || (typeof location !== 'undefined' ? location.search : ''));
  const contest = isContest(pathname || (typeof location !== 'undefined' ? location.pathname : ''));

  return {
    submissionId: String(id),
    slug: slug || getSlug(pathname) || 'unknown-problem',
    difficulty: difficulty || 'Medium',
    verdict,
    verdictLabel,
    runtime,
    runtimePercentile,
    memoryPercentile,
    isDaily: daily,
    isContest: contest,
    timestamp: typeof timestamp === 'number' ? timestamp : Date.now(),
  };
}
