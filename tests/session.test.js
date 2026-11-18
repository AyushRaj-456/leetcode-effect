import test from 'node:test';
import assert from 'node:assert/strict';
import { createSessionTracker } from '../src/content/session.js';

test('in-memory session tracker tracks attempts per problem and failures in a row without storage', () => {
  const tracker = createSessionTracker();

  // Problem 1: first attempt fails
  const s1 = tracker.recordSubmission('two-sum', 'wrong_answer');
  assert.equal(s1.attempt, 1);
  assert.equal(s1.failuresInARow, 1);
  assert.equal(s1.isMercy, false);

  // Problem 1: second attempt passes
  const s2 = tracker.recordSubmission('two-sum', 'accepted');
  assert.equal(s2.attempt, 2);
  assert.equal(s2.failuresInARow, 0); // reset on win
  assert.equal(s2.isMercy, false);

  // Problem 2: separate attempt counter per problem slug
  const p2_1 = tracker.recordSubmission('add-two-numbers', 'accepted');
  assert.equal(p2_1.attempt, 1);
  assert.equal(p2_1.failuresInARow, 0);

  // 5 failures in a row trigger mercy
  tracker.recordSubmission('median-of-arrays', 'wrong_answer'); // 1
  tracker.recordSubmission('median-of-arrays', 'time_limit');   // 2
  tracker.recordSubmission('median-of-arrays', 'wrong_answer'); // 3
  tracker.recordSubmission('median-of-arrays', 'wrong_answer'); // 4
  const f5 = tracker.recordSubmission('median-of-arrays', 'wrong_answer'); // 5
  assert.equal(f5.failuresInARow, 5);
  assert.equal(f5.isMercy, true);

  // Solved on 6th attempt resets failure streak
  const f6 = tracker.recordSubmission('median-of-arrays', 'accepted');
  assert.equal(f6.attempt, 6);
  assert.equal(f6.failuresInARow, 0);
  assert.equal(f6.isMercy, false);

  // Verify tracker reset
  tracker.reset();
  assert.equal(tracker.getAttemptCount('two-sum'), 0);
  assert.equal(tracker.getFailuresInARow(), 0);
});
