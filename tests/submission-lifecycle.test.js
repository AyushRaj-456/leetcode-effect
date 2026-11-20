import test from 'node:test';
import assert from 'node:assert/strict';

import {
  startDetector,
  resetSubmissionTracking,
  recordUserSubmitAction,
  seenSubmissionIds,
  submissionStates,
  registeredSubmitIds,
  isHandled,
  markHandled,
} from '../src/content/detector.js';

test('Submission Lifecycle: Page reload on Accepted result never triggers effects', async () => {
  resetSubmissionTracking();
  const triggeredEvents = [];

  // Setup detector with mock window and document
  const origWindow = global.window;
  const origDocument = global.document;
  const origLocation = global.location;

  const messageListeners = [];
  global.window = {
    addEventListener: (type, fn) => {
      if (type === 'message') messageListeners.push(fn);
    },
    removeEventListener: (type, fn) => {
      const idx = messageListeners.indexOf(fn);
      if (idx !== -1) messageListeners.splice(idx, 1);
    },
    postMessage: () => {},
  };
  global.document = {
    addEventListener: () => {},
    removeEventListener: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  global.location = {
    pathname: '/problems/two-sum/submissions/999888777/',
    search: '',
    origin: 'https://leetcode.com',
  };

  const stop = startDetector((event) => {
    triggeredEvents.push(event);
  });

  try {
    // Simulate page reload where LeetCode loads submission details for 999888777
    // WITHOUT any user submit action (inSession: false)
    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-result',
          id: '999888777',
          inSession: false,
          data: {
            state: 'SUCCESS',
            status_code: 10,
            status_msg: 'Accepted',
            total_correct: 50,
            total_testcases: 50,
          },
        },
      });
    }

    assert.equal(triggeredEvents.length, 0, 'Reloading on an Accepted submission must NEVER trigger effects');
  } finally {
    stop();
    global.window = origWindow;
    global.document = origDocument;
    global.location = origLocation;
    resetSubmissionTracking();
  }
});

test('Submission Lifecycle: Clicking historical submission in submissions panel never triggers effects', async () => {
  resetSubmissionTracking();
  const triggeredEvents = [];

  const messageListeners = [];
  const origWindow = global.window;
  const origDocument = global.document;
  const origLocation = global.location;

  global.window = {
    addEventListener: (type, fn) => {
      if (type === 'message') messageListeners.push(fn);
    },
    removeEventListener: (type, fn) => {
      const idx = messageListeners.indexOf(fn);
      if (idx !== -1) messageListeners.splice(idx, 1);
    },
    postMessage: () => {},
  };
  global.document = {
    addEventListener: () => {},
    removeEventListener: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  global.location = {
    pathname: '/problems/two-sum/',
    search: '',
    origin: 'https://leetcode.com',
  };

  const stop = startDetector((event) => {
    triggeredEvents.push(event);
  });

  try {
    // 1. User clicks an older Accepted submission from 2 days ago (#23)
    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-result',
          id: 'old-sub-23',
          inSession: false,
          data: {
            state: 'SUCCESS',
            status_code: 10,
            status_msg: 'Accepted',
            total_correct: 60,
            total_testcases: 60,
          },
        },
      });
    }

    // 2. User clicks an older Compile Error submission from last week (#18)
    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-result',
          id: 'old-sub-18',
          inSession: false,
          data: {
            state: 'SUCCESS',
            status_code: 20,
            status_msg: 'Compile Error',
            compile_error: 'syntax error',
          },
        },
      });
    }

    assert.equal(triggeredEvents.length, 0, 'Clicking past submissions in history must NEVER trigger effects');
  } finally {
    stop();
    global.window = origWindow;
    global.document = origDocument;
    global.location = origLocation;
    resetSubmissionTracking();
  }
});

test('Submission Lifecycle: Live submission via Submit button or Ctrl+Enter triggers exactly once', async () => {
  resetSubmissionTracking();
  const triggeredEvents = [];

  const messageListeners = [];
  let keydownListener = null;

  const origWindow = global.window;
  const origDocument = global.document;
  const origLocation = global.location;

  global.window = {
    addEventListener: (type, fn) => {
      if (type === 'message') messageListeners.push(fn);
    },
    removeEventListener: (type, fn) => {
      const idx = messageListeners.indexOf(fn);
      if (idx !== -1) messageListeners.splice(idx, 1);
    },
    postMessage: () => {},
  };
  global.document = {
    addEventListener: (type, fn) => {
      if (type === 'keydown') keydownListener = fn;
    },
    removeEventListener: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  global.location = {
    pathname: '/problems/two-sum/',
    search: '',
    origin: 'https://leetcode.com',
  };

  const stop = startDetector((event) => {
    triggeredEvents.push(event);
  });

  try {
    // 1. User presses Ctrl + Enter
    assert.ok(keydownListener, 'Keydown listener must be attached');
    keydownListener({
      key: 'Enter',
      ctrlKey: true,
      metaKey: false,
    });

    // 2. Network creates submission ID 3001
    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-created',
          id: '3001',
        },
      });
    }

    // 3. Verdict arrives: Accepted
    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-result',
          id: '3001',
          inSession: true,
          data: {
            state: 'SUCCESS',
            status_code: 10,
            status_msg: 'Accepted',
            total_correct: 55,
            total_testcases: 55,
            status_runtime: '12 ms',
            status_memory: '38.2 MB',
          },
        },
      });
    }

    assert.equal(triggeredEvents.length, 1, 'Must trigger exactly once on genuine submission');
    assert.equal(triggeredEvents[0].submissionId, '3001');
    assert.equal(triggeredEvents[0].verdict, 'accepted');

    // 4. Duplicate or repeated message for 3001 must not trigger again
    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-result',
          id: '3001',
          inSession: true,
          data: {
            state: 'SUCCESS',
            status_code: 10,
            status_msg: 'Accepted',
          },
        },
      });
    }
    assert.equal(triggeredEvents.length, 1, 'Duplicate check on same ID must be locked out');
  } finally {
    stop();
    global.window = origWindow;
    global.document = origDocument;
    global.location = origLocation;
    resetSubmissionTracking();
  }
});

test('Submission Lifecycle: Submitting on already solved problem triggers reliably for each new attempt', async () => {
  resetSubmissionTracking();
  const triggeredEvents = [];

  const messageListeners = [];
  const origWindow = global.window;
  const origDocument = global.document;
  const origLocation = global.location;

  global.window = {
    addEventListener: (type, fn) => {
      if (type === 'message') messageListeners.push(fn);
    },
    removeEventListener: () => {},
    postMessage: () => {},
  };
  global.document = {
    addEventListener: () => {},
    removeEventListener: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  global.location = {
    pathname: '/problems/two-sum/',
    search: '',
    origin: 'https://leetcode.com',
  };

  const stop = startDetector((event) => {
    triggeredEvents.push(event);
  });

  try {
    // Problem was already solved yesterday: history contains submission 1000
    seenSubmissionIds.add('1000');
    submissionStates.set('1000', { state: 'resolved', verdict: 'accepted' });

    // Now user submits a new solution today: submission 2001
    recordUserSubmitAction('2001');
    registeredSubmitIds.add('2001');

    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-result',
          id: '2001',
          inSession: true,
          data: {
            state: 'SUCCESS',
            status_code: 10,
            status_msg: 'Accepted',
            total_correct: 55,
            total_testcases: 55,
          },
        },
      });
    }

    assert.equal(triggeredEvents.length, 1, 'First new submission on solved problem must trigger Accepted');
    assert.equal(triggeredEvents[0].submissionId, '2001');
    assert.equal(triggeredEvents[0].verdict, 'accepted');

    // User submits AGAIN on the same problem: submission 2002
    recordUserSubmitAction('2002');
    registeredSubmitIds.add('2002');

    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-result',
          id: '2002',
          inSession: true,
          data: {
            state: 'SUCCESS',
            status_code: 10,
            status_msg: 'Accepted',
            total_correct: 55,
            total_testcases: 55,
          },
        },
      });
    }

    assert.equal(triggeredEvents.length, 2, 'Second new submission on solved problem must also trigger Accepted independently');
    assert.equal(triggeredEvents[1].submissionId, '2002');
    assert.equal(triggeredEvents[1].verdict, 'accepted');
  } finally {
    stop();
    global.window = origWindow;
    global.document = origDocument;
    global.location = origLocation;
    resetSubmissionTracking();
  }
});

test('Adversarial Scenario 1: Submit then click older submission before result arrives', async () => {
  resetSubmissionTracking();
  const triggeredEvents = [];

  const messageListeners = [];
  const origWindow = global.window;
  const origDocument = global.document;
  const origLocation = global.location;

  global.window = {
    addEventListener: (type, fn) => {
      if (type === 'message') messageListeners.push(fn);
    },
    removeEventListener: () => {},
    postMessage: () => {},
  };
  global.document = {
    addEventListener: () => {},
    removeEventListener: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  global.location = {
    pathname: '/problems/two-sum/',
    search: '',
    origin: 'https://leetcode.com',
  };

  const stop = startDetector((event) => {
    triggeredEvents.push(event);
  });

  try {
    // 1. User clicks Submit for new submission 5001
    recordUserSubmitAction();

    // 2. Submit response creates ID 5001
    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-created',
          id: '5001',
        },
      });
    }

    // 3. User immediately clicks older submission 999 (Accepted from yesterday)
    // while 5001 is still judging. A GraphQL details response arrives for 999.
    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-result',
          id: '999',
          inSession: false,
          data: {
            state: 'SUCCESS',
            status_code: 10,
            status_msg: 'Accepted',
            total_correct: 50,
            total_testcases: 50,
          },
        },
      });
    }

    // Older submission 999 must be dropped!
    assert.equal(triggeredEvents.length, 0, 'Older submission clicked while judging must be dropped');

    // 4. Now the real submission 5001 arrives with Compile Error
    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-result',
          id: '5001',
          inSession: true,
          data: {
            state: 'SUCCESS',
            status_code: 20,
            status_msg: 'Compile Error',
            compile_error: 'Syntax error',
          },
        },
      });
    }

    // Must trigger compile error for 5001
    assert.equal(triggeredEvents.length, 1, 'Genuine submission must trigger its own verdict');
    assert.equal(triggeredEvents[0].submissionId, '5001');
    assert.equal(triggeredEvents[0].verdict, 'compile_error');
  } finally {
    stop();
    global.window = origWindow;
    global.document = origDocument;
    global.location = origLocation;
    resetSubmissionTracking();
  }
});

test('Adversarial Scenario 2: Fast consecutive submissions both trigger independently', async () => {
  resetSubmissionTracking();
  const triggeredEvents = [];

  const messageListeners = [];
  const origWindow = global.window;
  const origDocument = global.document;
  const origLocation = global.location;

  global.window = {
    addEventListener: (type, fn) => {
      if (type === 'message') messageListeners.push(fn);
    },
    removeEventListener: () => {},
    postMessage: () => {},
  };
  global.document = {
    addEventListener: () => {},
    removeEventListener: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  global.location = {
    pathname: '/problems/two-sum/',
    search: '',
    origin: 'https://leetcode.com',
  };

  const stop = startDetector((event) => {
    triggeredEvents.push(event);
  });

  try {
    // Submit 1 (ID 6001)
    recordUserSubmitAction();
    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-created',
          id: '6001',
        },
      });
    }

    // Submit 2 (ID 6002) 1 second later while 6001 is still judging
    recordUserSubmitAction();
    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-created',
          id: '6002',
        },
      });
    }

    // Submit 1 finishes: Wrong Answer
    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-result',
          id: '6001',
          inSession: true,
          data: {
            state: 'SUCCESS',
            status_code: 11,
            status_msg: 'Wrong Answer',
            total_correct: 25,
            total_testcases: 50,
          },
        },
      });
    }

    assert.equal(triggeredEvents.length, 1);
    assert.equal(triggeredEvents[0].submissionId, '6001');
    assert.equal(triggeredEvents[0].verdict, 'wrong_answer');

    // Submit 2 finishes: Accepted
    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-result',
          id: '6002',
          inSession: true,
          data: {
            state: 'SUCCESS',
            status_code: 10,
            status_msg: 'Accepted',
            total_correct: 50,
            total_testcases: 50,
          },
        },
      });
    }

    assert.equal(triggeredEvents.length, 2);
    assert.equal(triggeredEvents[1].submissionId, '6002');
    assert.equal(triggeredEvents[1].verdict, 'accepted');
  } finally {
    stop();
    global.window = origWindow;
    global.document = origDocument;
    global.location = origLocation;
    resetSubmissionTracking();
  }
});

test('Adversarial Scenario 3: BFCache page restoration cleanly resets tracking', () => {
  resetSubmissionTracking();

  let pageShowListener = null;
  const origWindow = global.window;
  const origDocument = global.document;

  global.window = {
    addEventListener: (type, fn) => {
      if (type === 'pageshow') pageShowListener = fn;
    },
    removeEventListener: () => {},
    postMessage: () => {},
  };
  global.document = {
    addEventListener: () => {},
    removeEventListener: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
  };

  const stop = startDetector(() => {});

  try {
    // Prime some state
    recordUserSubmitAction('7001');
    registeredSubmitIds.add('7001');

    assert.ok(pageShowListener, 'Must register pageshow listener');
    pageShowListener({ persisted: true });

    assert.equal(registeredSubmitIds.size, 0, 'Must clear registeredSubmitIds on BFCache restore');
    assert.equal(isHandled('7001'), false, 'Must reset handled state');
  } finally {
    stop();
    global.window = origWindow;
    global.document = origDocument;
    resetSubmissionTracking();
  }
});

test('Submission Lifecycle: First Accepted submission on freshly opened problem triggers Accepted effect', async () => {
  resetSubmissionTracking();
  const triggeredEvents = [];

  const messageListeners = [];
  let clickListener = null;

  const origWindow = global.window;
  const origDocument = global.document;
  const origLocation = global.location;

  global.window = {
    addEventListener: (type, fn) => {
      if (type === 'message') messageListeners.push(fn);
    },
    removeEventListener: (type, fn) => {
      const idx = messageListeners.indexOf(fn);
      if (idx !== -1) messageListeners.splice(idx, 1);
    },
    postMessage: () => {},
  };

  // Mock Submit button
  const submitBtn = {
    getAttribute: (attr) => (attr === 'data-e2e-locator' ? 'console-submit-button' : null),
    textContent: 'Submit',
    closest: () => null,
  };

  global.document = {
    addEventListener: (type, fn) => {
      if (type === 'click') clickListener = fn;
    },
    removeEventListener: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  global.location = {
    pathname: '/problems/two-sum/',
    search: '',
    origin: 'https://leetcode.com',
  };

  const stop = startDetector((event) => {
    triggeredEvents.push(event);
  });

  try {
    // 1. User opens problem for first time and clicks Submit button
    assert.ok(clickListener, 'Click listener must be attached');
    clickListener({ target: submitBtn });

    // 2. Submit response creates submission 8001
    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-created',
          id: '8001',
        },
      });
    }

    // 3. Accepted verdict arrives with full testcase text in status_msg
    for (const listener of messageListeners) {
      await listener({
        source: global.window,
        origin: 'https://leetcode.com',
        data: {
          source: 'leetcode-effects',
          type: 'submission-result',
          id: '8001',
          inSession: true,
          data: {
            state: 'SUCCESS',
            status_code: 10,
            status_msg: 'Accepted (70/70 testcases passed)',
            total_correct: 70,
            total_testcases: 70,
            status_runtime: '14 ms',
            runtime_percentile: 77.7,
            status_memory: '37.8 MB',
            memory_percentile: 69.4,
          },
        },
      });
    }

    assert.equal(triggeredEvents.length, 1, 'First Accepted submission must trigger effect');
    assert.equal(triggeredEvents[0].submissionId, '8001');
    assert.equal(triggeredEvents[0].verdict, 'accepted');
    assert.equal(triggeredEvents[0].runtime, '14 ms');
    assert.equal(triggeredEvents[0].runtimePercentile, 77.7);
    assert.equal(triggeredEvents[0].memoryPercentile, 69.4);
  } finally {
    stop();
    global.window = origWindow;
    global.document = origDocument;
    global.location = origLocation;
    resetSubmissionTracking();
  }
});

test('Submission Lifecycle: DOM fallback triggers Accepted on live panel containing All Submissions back button', async () => {
  resetSubmissionTracking();
  const triggeredEvents = [];

  let clickListener = null;
  let observerCallback = null;

  const origWindow = global.window;
  const origDocument = global.document;
  const origLocation = global.location;
  const origMO = global.MutationObserver;

  global.window = {
    addEventListener: () => {},
    removeEventListener: () => {},
    postMessage: () => {},
  };

  // Mock Submit button
  const submitBtn = {
    getAttribute: (attr) => (attr === 'data-e2e-locator' ? 'console-submit-button' : null),
    textContent: 'Submit',
    closest: () => null,
  };

  // Mock DOM tree for live Accepted panel with 'All Submissions'
  const tabpanel = {
    getAttribute: (attr) => (attr === 'role' ? 'tabpanel' : null),
    classList: { contains: () => false },
    textContent: 'All Submissions Accepted 70 / 70 testcases passed ayush_raj submitted at Nov 19 19:33 Runtime 14 ms Beats 77.72% Memory 37.81 MB Beats 69.43%',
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
    textContent: 'Runtime 14 ms Beats 77.72%',
  };

  const runtimeVal = { parentElement: runtimeCard, children: [], textContent: '14 ms' };
  const runtimeBeats = { parentElement: runtimeCard, children: [], textContent: 'Beats 77.72%' };

  const memoryCard = {
    parentElement: tabpanel,
    textContent: 'Memory 37.81 MB Beats 69.43%',
  };

  const memoryVal = { parentElement: memoryCard, children: [], textContent: '37.81 MB' };
  const memoryBeats = { parentElement: memoryCard, children: [], textContent: 'Beats 69.43%' };

  tabpanel.querySelectorAll = (sel) => {
    if (sel === 'div, span, p') {
      return [runtimeVal, runtimeBeats, memoryVal, memoryBeats];
    }
    return [];
  };

  global.document = {
    addEventListener: (type, fn) => {
      if (type === 'click') clickListener = fn;
    },
    removeEventListener: () => {},
    querySelector: () => null,
    querySelectorAll: (sel) => {
      if (sel === 'h2, h3, h4, div, span') {
        return [acceptedSpan];
      }
      return [];
    },
    body: {},
  };

  global.MutationObserver = class {
    constructor(cb) {
      observerCallback = cb;
    }
    observe() {}
    disconnect() {}
  };

  global.location = {
    pathname: '/problems/two-sum/',
    search: '',
    origin: 'https://leetcode.com',
  };

  const stop = startDetector((event) => {
    triggeredEvents.push(event);
  });

  try {
    // 1. User clicks Submit button
    clickListener({ target: submitBtn });

    // Fast-forward armed timer
    await new Promise((r) => setTimeout(r, 350));

    // 2. DOM mutation happens: LeetCode mounts Accepted tab panel
    if (observerCallback) {
      observerCallback();
    }

    // Wait a brief tick for async handler
    await new Promise((r) => setTimeout(r, 50));

    assert.equal(triggeredEvents.length, 1, 'DOM fallback must detect Accepted even with All Submissions back button');
    assert.equal(triggeredEvents[0].verdict, 'accepted');
    assert.equal(triggeredEvents[0].runtime, '14 ms');
    assert.equal(triggeredEvents[0].runtimePercentile, 77.7);
    assert.equal(triggeredEvents[0].memoryPercentile, 69.4);
  } finally {
    stop();
    global.window = origWindow;
    global.document = origDocument;
    global.location = origLocation;
    global.MutationObserver = origMO;
    resetSubmissionTracking();
  }
});
