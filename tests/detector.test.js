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
    textContent: 'Accepted Runtime 3 ms Beats 98.7%',
    querySelector: (sel) => {
      if (sel === '[data-e2e-locator="submission-result"]') {
        return {
          textContent: 'Accepted',
          getAttribute: (attr) => (attr === 'data-e2e-locator' ? 'submission-result' : null),
        };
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

test('findDomVerdict correctly parses nested real-world LeetCode submission tab', () => {
  // Simulates real LeetCode DOM where Accepted is a leaf span in a header div,
  // and Runtime/Memory cards are separate sibling divs inside the tabpanel,
  // with the real-world '<- All Submissions' back navigation button at the top
  const tabpanel = {
    getAttribute: (attr) => (attr === 'role' ? 'tabpanel' : null),
    classList: { contains: () => false },
    textContent: 'All Submissions Accepted 70 / 70 testcases passed ayush_raj submitted at Nov 19 19:33 Runtime 15 ms Beats 62.18% Memory 37.90 MB Beats 69.43%',
  };

  const headerDiv = {
    parentElement: tabpanel,
    textContent: 'Accepted 70 / 70 testcases passed',
    closest: (sel) => (sel.includes('tabpanel') ? tabpanel : null),
  };

  const acceptedSpan = {
    parentElement: headerDiv,
    children: [],
    textContent: 'Accepted',
    closest: (sel) => (sel.includes('tabpanel') ? tabpanel : null),
  };

  const runtimeCard = {
    parentElement: tabpanel,
    textContent: 'Runtime 15 ms Beats 62.18%',
  };

  const runtimeVal = {
    parentElement: runtimeCard,
    children: [],
    textContent: '15 ms',
  };

  const runtimeBeats = {
    parentElement: runtimeCard,
    children: [],
    textContent: 'Beats 62.18%',
  };

  const memoryCard = {
    parentElement: tabpanel,
    textContent: 'Memory 37.90 MB Beats 69.43%',
  };

  const memoryVal = {
    parentElement: memoryCard,
    children: [],
    textContent: '37.90 MB',
  };

  const memoryBeats = {
    parentElement: memoryCard,
    children: [],
    textContent: 'Beats 69.43%',
  };

  tabpanel.querySelectorAll = (sel) => {
    if (sel === 'div, span, p') {
      return [runtimeVal, runtimeBeats, memoryVal, memoryBeats];
    }
    return [];
  };

  const mockRoot = {
    querySelector: () => null,
    querySelectorAll: (sel) => {
      if (sel === 'h2, h3, h4, div, span') {
        return [acceptedSpan];
      }
      return [];
    },
  };

  const res = findDomVerdict(mockRoot);
  assert.ok(res, 'Must return a verdict for real-world nested structure');
  assert.equal(res.verdict, 'accepted');
  assert.equal(res.verdictLabel, 'ACCEPTED');
  assert.equal(res.runtime, '15 ms');
  assert.equal(res.runtimePercentile, 62.2);
  assert.equal(res.memoryPercentile, 69.4);
});

test('findDomVerdict parses fragmented React spans where Beats and percentile are separate elements', () => {
  const tabpanel = {
    getAttribute: (attr) => (attr === 'role' ? 'tabpanel' : null),
    classList: { contains: () => false },
    textContent: 'Accepted 70 / 70 testcases passed submitted at Nov 19 Runtime 15 ms Beats 84.97% Memory 38.01 MB Beats 16.06%',
  };

  const headerDiv = {
    parentElement: tabpanel,
    textContent: 'Accepted 70 / 70 testcases passed',
    closest: (sel) => (sel.includes('tabpanel') ? tabpanel : null),
  };

  const acceptedSpan = {
    parentElement: headerDiv,
    children: [],
    textContent: 'Accepted',
    closest: (sel) => (sel.includes('tabpanel') ? tabpanel : null),
  };

  // Leaves have fragmented text: 'Beats' and '84.97%' separately
  const spanBeats = { parentElement: tabpanel, children: [], textContent: 'Beats' };
  const spanPercent = { parentElement: tabpanel, children: [], textContent: '84.97%' };

  tabpanel.querySelectorAll = () => [spanBeats, spanPercent];

  const mockRoot = {
    querySelector: () => null,
    querySelectorAll: (sel) => {
      if (sel === 'h2, h3, h4, div, span') return [acceptedSpan];
      return [];
    },
  };

  const res = findDomVerdict(mockRoot);
  assert.ok(res);
  assert.equal(res.verdict, 'accepted');
  assert.equal(res.runtime, '15 ms');
  assert.equal(res.runtimePercentile, 85);
  assert.equal(res.memoryPercentile, 16.1);
});

test('isSubmitButton matches nested SVG/span children inside submit button', () => {
  const btn = {
    parentElement: null,
    getAttribute: () => null,
    textContent: 'Submit',
  };
  const svg = {
    parentElement: btn,
    getAttribute: () => null,
    textContent: '',
  };
  const path = {
    parentElement: svg,
    getAttribute: () => null,
    textContent: '',
  };

  assert.equal(isSubmitButton(path), true);
  assert.equal(isSubmitButton(svg), true);
  assert.equal(isSubmitButton(btn), true);
});

test('findDomVerdict handles root Document node where root.textContent is null but root.body has the content', () => {
  const body = {
    textContent: 'Accepted 70 / 70 testcases passed submitted at Nov 19 Runtime 14 ms Beats 77.72% Memory 37.81 MB Beats 69.43%',
    querySelectorAll: () => [],
  };

  const acceptedSpan = {
    children: [],
    textContent: 'Accepted',
    closest: (sel) => null,
  };

  const mockDocument = {
    textContent: null, // As specified by W3C DOM Living Standard for Document nodes
    body,
    querySelector: () => null,
    querySelectorAll: (sel) => {
      if (sel === 'h2, h3, h4, div, span') return [acceptedSpan];
      return [];
    },
  };

  const res = findDomVerdict(mockDocument);
  assert.ok(res, 'Document with null textContent must correctly fall back to body');
  assert.equal(res.verdict, 'accepted');
  assert.equal(res.runtime, '14 ms');
  assert.equal(res.runtimePercentile, 77.7);
  assert.equal(res.memoryPercentile, 69.4);
});

test('findDomVerdict climbs parent tree when child is inside narrow data-layout-path without metrics', () => {
  const outerContainer = {
    textContent: 'Accepted 70 / 70 testcases passed Runtime 6 ms Beats 43.02% Memory 16.24 MB Beats 6.28%',
    closest: () => null,
  };

  const narrowSubPane = {
    parentElement: outerContainer,
    getAttribute: (attr) => (attr === 'data-layout-path' ? '0/0/0' : null),
    textContent: 'Accepted 70 / 70 testcases passed',
    closest: (sel) => (sel.includes('data-layout-path') ? narrowSubPane : null),
  };

  const acceptedSpan = {
    parentElement: narrowSubPane,
    children: [],
    textContent: 'Accepted',
    closest: (sel) => (sel.includes('data-layout-path') ? narrowSubPane : null),
  };

  const mockRoot = {
    textContent: null,
    body: outerContainer,
    querySelector: () => null,
    querySelectorAll: (sel) => {
      if (sel === 'h2, h3, h4, div, span') return [acceptedSpan];
      return [];
    },
  };

  const res = findDomVerdict(mockRoot);
  assert.ok(res, 'Must climb up past narrow sub-pane to find full metrics');
  assert.equal(res.verdict, 'accepted');
  assert.equal(res.runtime, '6 ms');
  assert.equal(res.runtimePercentile, 43);
  assert.equal(res.memoryPercentile, 6.3);
});

test('fetchDifficulty caches and defaults gracefully', async () => {
  difficultyCache.set('cached-problem', 'Hard');
  assert.equal(await fetchDifficulty('cached-problem'), 'Hard');

  // Unknown problem with no DOM returns default 'Medium'
  const diff = await fetchDifficulty('unknown-xyz-' + Date.now());
  assert.equal(diff, 'Medium');
});
