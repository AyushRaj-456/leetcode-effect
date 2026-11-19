/**
 * Demonstrates the result detection bug before and after fix:
 * 1. Historical Accepted rows are rejected.
 * 2. Unexpected status resolves to unknown (never defaults to wrong_answer).
 */
import { findDomVerdict } from '../src/content/dom-fallback.js';
import { resolveVerdict } from '../src/content/parse.js';

console.log('--- DEMONSTRATING DOM FALLBACK SAFEGUARDS ---');

// Mock DOM of a LeetCode problem page with "All Submissions" history tab open
const mockDocument = {
  querySelector: () => null,
  querySelectorAll: (sel) => {
    if (sel === 'div, span, h4, p' || sel === 'div, span, p') {
      return [
        { children: [], textContent: '1. Two Sum', closest: () => null },
        { children: [], textContent: 'Easy', closest: () => null },
        { children: [], textContent: 'Accepted', closest: () => ({ tagName: 'TABLE' }) },
        { children: [], textContent: 'Runtime: 5 ms', closest: () => null, parentElement: { textContent: 'Runtime: 5 ms' } },
        { children: [], textContent: 'Beats 89.4%', closest: () => null, parentElement: { textContent: 'Beats 89.4%' } },
      ];
    }
    return [];
  },
};

const domResult = findDomVerdict(mockDocument);
console.log('[LeetCode Effects] findDomVerdict result (history row ignored):', domResult);

console.log('\n--- DEMONSTRATING STRICT VERDICT RESOLUTION ---');
const unknownResult = resolveVerdict('SomeUnexpectedStatus');
console.log('[LeetCode Effects] resolveVerdict("SomeUnexpectedStatus") returned:', unknownResult);
