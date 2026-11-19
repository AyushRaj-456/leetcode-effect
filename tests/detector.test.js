import test from 'node:test';
import assert from 'node:assert/strict';
import { isSubmitButton, isRunButton, findDomVerdict } from '../src/content/dom-fallback.js';
import { isHandled, markHandled, seenSubmissionIds, difficultyCache, fetchDifficulty } from '../src/content/detector.js';

test('isSubmitButton correctly detects LeetCode submit buttons', () => {
  const mockSubmit1 = {
    getAttribute: (attr) => (attr === 'data-e2e-locator' ? 'console-submit-button' : null),
    textContent: 'Submit',
  };
  const mockSubmit2 = {
    getAttribute: (attr) => (attr === 'data-cy' ? 'submit-code-btn' : null),
    textContent: '',
  };
  const mockSubmit3 = {
    getAttribute: () => null,
    textContent: '  Submit  ',
  };
  const mockRun = {
    getAttribute: (attr) => (attr === 'data-e2e-locator' ? 'console-run-button' : null),
    textContent: 'Run',
  };
  const mockOther = {
    getAttribute: () => null,
    textContent: 'Console',
  };

  assert.equal(isSubmitButton(mockSubmit1), true);
  assert.equal(isSubmitButton(mockSubmit2), true);
  assert.equal(isSubmitButton(mockSubmit3), true);
  assert.equal(isSubmitButton(mockRun), false);
  assert.equal(isSubmitButton(mockOther), false);
  assert.equal(isSubmitButton(null), false);
});

test('isRunButton correctly detects Run buttons and rejects Submit', () => {
  const mockRun1 = {
    getAttribute: (attr) => (attr === 'data-e2e-locator' ? 'console-run-button' : null),
    textContent: 'Run',
  };
  const mockRun2 = {
    getAttribute: (attr) => (attr === 'data-cy' ? 'run-code-btn' : null),
    textContent: '',
  };
  const mockRun3 = {
    getAttribute: () => null,
    textContent: 'Run Code',
  };
  const mockSubmit = {
    getAttribute: (attr) => (attr === 'data-e2e-locator' ? 'console-submit-button' : null),
    textContent: 'Submit',
  };

  assert.equal(isRunButton(mockRun1), true);
  assert.equal(isRunButton(mockRun2), true);
  assert.equal(isRunButton(mockRun3), true);
  assert.equal(isRunButton(mockSubmit), false);
});

test('isHandled and markHandled prevent duplicate triggers', () => {
  seenSubmissionIds.clear();
  const testId = 'sub-test-999';

  assert.equal(isHandled(testId), false);
  markHandled(testId);
  assert.equal(isHandled(testId), true);

  // Time-based deduping window
  const now = Date.now();
  assert.equal(isHandled(now), true);
  assert.equal(isHandled(now - 5000), false);
});

test('findDomVerdict parses verdict from mock DOM root', () => {
  const mockRoot = {
    querySelector: (sel) => {
      if (sel === '[data-e2e-locator="submission-result"]') {
        return { textContent: 'Accepted' };
      }
      return null;
    },
    querySelectorAll: (sel) => {
      if (sel === 'div, span, p') {
        return [
          { children: [], textContent: 'Runtime 3 ms', parentElement: { textContent: 'Runtime 3 ms' } },
          { children: [], textContent: 'Beats 98.7% of users', parentElement: { textContent: 'Beats 98.7%' } },
        ];
      }
      return [];
    },
  };

  const res = findDomVerdict(mockRoot);
  assert.ok(res);
  assert.equal(res.verdict, 'accepted');
  assert.equal(res.verdictLabel, 'ACCEPTED');
  assert.equal(res.runtime, '3 ms');
  assert.equal(res.runtimePercentile, 98.7);
});

test('findDomVerdict handles leaf elements when data-e2e-locator is missing', () => {
  const mockLeafRoot = {
    querySelector: () => null,
    querySelectorAll: () => [
      {
        children: [],
        textContent: 'Time Limit Exceeded',
        closest: (sel) => (sel.includes('submission-result') ? { textContent: 'Time Limit Exceeded' } : null),
      },
    ],
  };

  const res = findDomVerdict(mockLeafRoot);
  assert.ok(res);
  assert.equal(res.verdict, 'time_limit');
  assert.equal(res.verdictLabel, 'TIME LIMIT EXCEEDED');
});

test('fetchDifficulty caches and defaults gracefully', async () => {
  difficultyCache.set('cached-problem', 'Hard');
  assert.equal(await fetchDifficulty('cached-problem'), 'Hard');

  // Unknown problem with no DOM returns default 'Medium'
  const diff = await fetchDifficulty('unknown-xyz-' + Date.now());
  assert.equal(diff, 'Medium');
});
