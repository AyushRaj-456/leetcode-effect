import test from 'node:test';
import assert from 'node:assert/strict';

import { recordPipelineStage, getPipelineHistory, clearPipelineHistory, PIPELINE_STAGES } from '../src/shared/pipeline-logger.js';
import { resolveStrictVerdict } from '../src/content/verdict.js';

test('Pipeline logger tracks S0..S12 with circular buffer capped at 20 events', () => {
  // Clear any existing history
  clearPipelineHistory();

  // Record 25 stages
  for (let i = 0; i < 25; i++) {
    const stage = `S${i % 13}`;
    recordPipelineStage(stage, i % 2 === 0 ? 'reached' : 'dropped', {
      reason: i % 2 === 0 ? '' : 'test-reason',
      submissionId: `id-${i}`,
      details: { step: i },
    });
  }

  const history = getPipelineHistory();
  assert.equal(history.length, 20, 'History must be capped at 20 events');
  assert.equal(history[history.length - 1].submissionId, 'id-24');
  assert.equal(PIPELINE_STAGES.S0, 'Content script loaded');
  assert.equal(PIPELINE_STAGES.S5, 'Submission tracking decision');
  assert.equal(PIPELINE_STAGES.S12, 'Audio and voice played');
});

test('Multi-signal fresh submission triangulation logic', () => {
  const registeredSubmitIds = new Set();
  const polledSubmissions = new Map();
  const handledIds = new Set();
  let lastSubmitClickTime = 0;

  const evaluateFreshSubmission = ({ id, state, now }) => {
    const sId = String(id);
    if (sId.toLowerCase().startsWith('runcode')) {
      return { fresh: false, reason: 'runcode' };
    }
    if (handledIds.has(sId)) {
      return { fresh: false, reason: 'duplicate' };
    }

    if (state === 'PENDING' || state === 'STARTED') {
      const entry = polledSubmissions.get(sId) || { sawPending: false };
      entry.sawPending = true;
      polledSubmissions.set(sId, entry);
      return { fresh: false, reason: 'pending-state' };
    }

    if (state !== 'SUCCESS') {
      return { fresh: false, reason: 'non-success' };
    }

    // Triangulation:
    const signalA = registeredSubmitIds.has(sId);
    const signalB = polledSubmissions.get(sId)?.sawPending === true;
    const signalC = lastSubmitClickTime > 0 && (now - lastSubmitClickTime <= 20000);

    if (signalA || signalB || signalC) {
      handledIds.add(sId);
      return {
        fresh: true,
        signals: { signalA, signalB, signalC },
      };
    }

    return { fresh: false, reason: 'untracked-foreign-history' };
  };

  const now = 100000;

  // 1. History item: Clicked in past submissions tab
  // No submit response, no prior pending state, no recent submit click
  const historyCheck = evaluateFreshSubmission({ id: 'history-99', state: 'SUCCESS', now });
  assert.equal(historyCheck.fresh, false);
  assert.equal(historyCheck.reason, 'untracked-foreign-history');

  // 2. Signal A: Submit POST was intercepted and registered
  registeredSubmitIds.add('sub-101');
  const signalACheck = evaluateFreshSubmission({ id: 'sub-101', state: 'SUCCESS', now });
  assert.equal(signalACheck.fresh, true);
  assert.equal(signalACheck.signals.signalA, true);

  // 3. Signal B: Submit POST was missed (e.g. GraphQL or custom fetch), BUT polling saw PENDING first
  evaluateFreshSubmission({ id: 'sub-102', state: 'PENDING', now });
  const signalBCheck = evaluateFreshSubmission({ id: 'sub-102', state: 'SUCCESS', now: now + 1000 });
  assert.equal(signalBCheck.fresh, true);
  assert.equal(signalBCheck.signals.signalB, true);

  // 4. Signal C: Both submit POST and PENDING were missed, but user clicked Submit within 20s
  lastSubmitClickTime = now - 5000; // 5 seconds ago
  const signalCCheck = evaluateFreshSubmission({ id: 'sub-103', state: 'SUCCESS', now });
  assert.equal(signalCCheck.fresh, true);
  assert.equal(signalCCheck.signals.signalC, true);

  // 5. Old submit click (> 20s ago) with no other signals must be rejected
  lastSubmitClickTime = now - 25000; // 25 seconds ago
  const expiredClickCheck = evaluateFreshSubmission({ id: 'sub-104', state: 'SUCCESS', now });
  assert.equal(expiredClickCheck.fresh, false);
  assert.equal(expiredClickCheck.reason, 'untracked-foreign-history');

  // 6. Runcode IDs must always be rejected
  const runCodeCheck = evaluateFreshSubmission({ id: 'runcode_123', state: 'SUCCESS', now });
  assert.equal(runCodeCheck.fresh, false);
  assert.equal(runCodeCheck.reason, 'runcode');

  // 7. Duplicate checks for already handled submission must be rejected
  const dupCheck = evaluateFreshSubmission({ id: 'sub-101', state: 'SUCCESS', now });
  assert.equal(dupCheck.fresh, false);
  assert.equal(dupCheck.reason, 'duplicate');
});

test('Strict verdict robustness with stringified numbers and case variations', () => {
  // Numeric strings
  const acceptedString = {
    status_code: '10',
    status_msg: 'accepted',
    state: 'SUCCESS',
    total_correct: '45',
    total_testcases: '45',
  };
  assert.equal(resolveStrictVerdict(acceptedString), 'accepted');

  // Accepted with no testcase counts (e.g. SQL / concurrency)
  const acceptedNoTestcases = {
    status_code: 10,
    status_msg: 'Accepted',
    state: 'SUCCESS',
  };
  assert.equal(resolveStrictVerdict(acceptedNoTestcases), 'accepted');

  // Wrong Answer with string code
  const waString = {
    status_code: '11',
    status_msg: 'wrong answer',
  };
  assert.equal(resolveStrictVerdict(waString), 'wrong_answer');

  // Compile Error case variation
  const ceVariation = {
    status_code: '20',
    status_msg: 'COMPILE ERROR',
    compile_error: 'syntax error',
  };
  assert.equal(resolveStrictVerdict(ceVariation), 'compile_error');
});
