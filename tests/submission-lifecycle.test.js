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
