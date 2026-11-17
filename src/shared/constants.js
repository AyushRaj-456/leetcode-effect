export const MSG_SOURCE = 'leetcode-effects';

export const VERDICTS = {
  accepted: { label: 'ACCEPTED', code: 10 },
  wrong_answer: { label: 'WRONG ANSWER', code: 11 },
  memory_limit: { label: 'MEMORY LIMIT EXCEEDED', code: 12 },
  output_limit: { label: 'OUTPUT LIMIT EXCEEDED', code: 13 },
  time_limit: { label: 'TIME LIMIT EXCEEDED', code: 14 },
  runtime_error: { label: 'RUNTIME ERROR', code: 15 },
  compile_error: { label: 'COMPILE ERROR', code: 20 },
};

export const STATUS_CODE_TO_VERDICT = Object.fromEntries(
  Object.entries(VERDICTS).map(([k, v]) => [v.code, k]),
);
