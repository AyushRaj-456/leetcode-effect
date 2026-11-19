import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  getSlug,
  isDaily,
  isContest,
  isRunCode,
  parsePercentile,
  parseRuntime,
  resolveVerdict,
  normalizeSubmission,
} from '../src/content/parse.js';

function loadFixture(name) {
  return JSON.parse(readFileSync(`tests/fixtures/${name}.json`, 'utf8'));
}

test('getSlug handles all LeetCode problem URL layouts', () => {
  assert.equal(getSlug('/problems/two-sum/'), 'two-sum');
  assert.equal(getSlug('/problems/two-sum'), 'two-sum');
  assert.equal(getSlug('/problems/two-sum/description/'), 'two-sum');
  assert.equal(getSlug('/problems/two-sum/submissions/'), 'two-sum');
  assert.equal(getSlug('/problems/two-sum/solutions/'), 'two-sum');
  assert.equal(
    getSlug('/contest/weekly-contest-300/problems/number-of-people-aware-of-a-secret/'),
    'number-of-people-aware-of-a-secret',
  );
  assert.equal(
    getSlug('/contest/weekly-contest-300/problems/number-of-people-aware-of-a-secret/submissions/'),
    'number-of-people-aware-of-a-secret',
  );
  assert.equal(getSlug('/explore/featured/card/'), null);
  assert.equal(getSlug('/'), null);
  assert.equal(getSlug(''), null);
  assert.equal(getSlug(null), null);
});

test('isDaily detects daily question query parameter', () => {
  assert.equal(isDaily('?envType=daily-question'), true);
  assert.equal(isDaily('?foo=bar&envType=daily-question&baz=1'), true);
  assert.equal(isDaily('?envType=study-plan'), false);
  assert.equal(isDaily(''), false);
  assert.equal(isDaily(null), false);
});

test('isContest detects contest URLs', () => {
  assert.equal(isContest('/contest/weekly-contest-300/problems/two-sum/'), true);
  assert.equal(isContest('/problems/two-sum/'), false);
  assert.equal(isContest(''), false);
});

test('isRunCode identifies Run button IDs and accepts real submissions', () => {
  assert.equal(isRunCode('runcode_123456789'), true);
  assert.equal(isRunCode('RUNCODE_999'), true);
  assert.equal(isRunCode('1234567890'), false);
  assert.equal(isRunCode('submission-42'), false);
  assert.equal(isRunCode(null), false);
});

test('resolveVerdict handles numeric status codes and text messages', () => {
  assert.deepEqual(resolveVerdict(10), { verdict: 'accepted', verdictLabel: 'ACCEPTED' });
  assert.deepEqual(resolveVerdict(11), { verdict: 'wrong_answer', verdictLabel: 'WRONG ANSWER' });
  assert.deepEqual(resolveVerdict(12), { verdict: 'memory_limit', verdictLabel: 'MEMORY LIMIT EXCEEDED' });
  assert.deepEqual(resolveVerdict(13), { verdict: 'output_limit', verdictLabel: 'OUTPUT LIMIT EXCEEDED' });
  assert.deepEqual(resolveVerdict(14), { verdict: 'time_limit', verdictLabel: 'TIME LIMIT EXCEEDED' });
  assert.deepEqual(resolveVerdict(15), { verdict: 'runtime_error', verdictLabel: 'RUNTIME ERROR' });
  assert.deepEqual(resolveVerdict(20), { verdict: 'compile_error', verdictLabel: 'COMPILE ERROR' });

  assert.deepEqual(resolveVerdict('Accepted'), { verdict: 'accepted', verdictLabel: 'ACCEPTED' });
  assert.deepEqual(resolveVerdict('Wrong Answer'), { verdict: 'wrong_answer', verdictLabel: 'WRONG ANSWER' });
  assert.deepEqual(resolveVerdict('Time Limit Exceeded'), { verdict: 'time_limit', verdictLabel: 'TIME LIMIT EXCEEDED' });
  assert.deepEqual(resolveVerdict('Memory Limit Exceeded'), { verdict: 'memory_limit', verdictLabel: 'MEMORY LIMIT EXCEEDED' });
  assert.deepEqual(resolveVerdict('Output Limit Exceeded'), { verdict: 'output_limit', verdictLabel: 'OUTPUT LIMIT EXCEEDED' });
  assert.deepEqual(resolveVerdict('Runtime Error'), { verdict: 'runtime_error', verdictLabel: 'RUNTIME ERROR' });
  assert.deepEqual(resolveVerdict('Compile Error'), { verdict: 'compile_error', verdictLabel: 'COMPILE ERROR' });

  assert.deepEqual(resolveVerdict('unknown'), { verdict: 'unknown', verdictLabel: 'UNKNOWN' });
  assert.deepEqual(resolveVerdict(999), { verdict: 'unknown', verdictLabel: 'UNKNOWN' });
  assert.deepEqual(resolveVerdict(null), { verdict: 'unknown', verdictLabel: 'UNKNOWN' });
});

test('parsePercentile and parseRuntime format values correctly', () => {
  assert.equal(parsePercentile(98.7123), 98.7);
  assert.equal(parsePercentile(0), 0);
  assert.equal(parsePercentile(null), null);
  assert.equal(parsePercentile('98.7'), null);
  assert.equal(parsePercentile(NaN), null);

  assert.equal(parseRuntime('3 ms'), '3 ms');
  assert.equal(parseRuntime(' 3 ms '), '3 ms');
  assert.equal(parseRuntime('N/A'), null);
  assert.equal(parseRuntime(''), null);
  assert.equal(parseRuntime(null), null);
});

test('normalizeSubmission parses Accepted fixture', () => {
  const fixture = loadFixture('check-accepted');
  const event = normalizeSubmission('1001', fixture, {
    slug: 'two-sum',
    difficulty: 'Easy',
    search: '?envType=daily-question',
    pathname: '/problems/two-sum/submissions/',
    timestamp: 1700000000000,
  });

  assert.equal(event.submissionId, '1001');
  assert.equal(event.slug, 'two-sum');
  assert.equal(event.difficulty, 'Easy');
  assert.equal(event.verdict, 'accepted');
  assert.equal(event.verdictLabel, 'ACCEPTED');
  assert.equal(event.runtime, '3 ms');
  assert.equal(event.runtimePercentile, 98.7);
  assert.equal(event.memoryPercentile, 76.2);
  assert.equal(event.isDaily, true);
  assert.equal(event.isContest, false);
  assert.equal(event.timestamp, 1700000000000);
});

test('normalizeSubmission parses Wrong Answer fixture', () => {
  const fixture = loadFixture('check-wrong-answer');
  const event = normalizeSubmission('1002', fixture, {
    slug: 'two-sum',
    difficulty: 'Easy',
  });
  assert.equal(event.verdict, 'wrong_answer');
  assert.equal(event.verdictLabel, 'WRONG ANSWER');
  assert.equal(event.runtime, '0 ms');
  assert.equal(event.runtimePercentile, null);
  assert.equal(event.memoryPercentile, null);
});

test('normalizeSubmission parses Time Limit Exceeded fixture', () => {
  const fixture = loadFixture('check-time-limit');
  const event = normalizeSubmission('1003', fixture, {
    slug: 'two-sum',
    difficulty: 'Medium',
  });
  assert.equal(event.verdict, 'time_limit');
  assert.equal(event.verdictLabel, 'TIME LIMIT EXCEEDED');
  assert.equal(event.runtime, null);
});

test('normalizeSubmission parses Memory Limit Exceeded fixture', () => {
  const fixture = loadFixture('check-memory-limit');
  const event = normalizeSubmission('1004', fixture, { slug: 'two-sum' });
  assert.equal(event.verdict, 'memory_limit');
  assert.equal(event.verdictLabel, 'MEMORY LIMIT EXCEEDED');
});

test('normalizeSubmission parses Output Limit Exceeded fixture', () => {
  const fixture = loadFixture('check-output-limit');
  const event = normalizeSubmission('1005', fixture, { slug: 'two-sum' });
  assert.equal(event.verdict, 'output_limit');
  assert.equal(event.verdictLabel, 'OUTPUT LIMIT EXCEEDED');
});

test('normalizeSubmission parses Runtime Error fixture', () => {
  const fixture = loadFixture('check-runtime-error');
  const event = normalizeSubmission('1006', fixture, { slug: 'two-sum' });
  assert.equal(event.verdict, 'runtime_error');
  assert.equal(event.verdictLabel, 'RUNTIME ERROR');
});

test('normalizeSubmission parses Compile Error fixture', () => {
  const fixture = loadFixture('check-compile-error');
  const event = normalizeSubmission('1007', fixture, {
    slug: 'two-sum',
    pathname: '/contest/weekly-contest-300/problems/two-sum/',
  });
  assert.equal(event.verdict, 'compile_error');
  assert.equal(event.verdictLabel, 'COMPILE ERROR');
  assert.equal(event.isContest, true);
});
