import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createMockLeetCodeServer() {
  const htmlPath = path.resolve(__dirname, 'mock-leetcode.html');
  const mockHtml = fs.readFileSync(htmlPath, 'utf8');

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);

    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', '*');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    // 1. Problem page
    if (url.pathname.startsWith('/problems/') || url.pathname === '/' || url.pathname === '/mock-leetcode.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(mockHtml);
      return;
    }

    // 2. Submission check endpoint
    const checkMatch = /\/submissions\/detail\/([^/]+)\/check\/?/.exec(url.pathname);
    if (checkMatch) {
      const id = checkMatch[1];
      const verdict = url.searchParams.get('verdict') || (id.startsWith('runcode_') ? 'run_code' : 'accepted');

      const payloads = {
        accepted: {
          state: 'SUCCESS',
          status_code: 10,
          status_msg: 'Accepted',
          total_correct: 50,
          total_testcases: 50,
          status_runtime: '42 ms',
          runtime_percentile: 98.7,
          status_memory: '42.1 MB',
          memory_percentile: 84.2,
        },
        wrong_answer: {
          state: 'SUCCESS',
          status_code: 11,
          status_msg: 'Wrong Answer',
          total_correct: 34,
          total_testcases: 50,
        },
        time_limit: {
          state: 'SUCCESS',
          status_code: 12,
          status_msg: 'Time Limit Exceeded',
          total_correct: 48,
          total_testcases: 50,
        },
        memory_limit: {
          state: 'SUCCESS',
          status_code: 13,
          status_msg: 'Memory Limit Exceeded',
          total_correct: 22,
          total_testcases: 50,
        },
        output_limit: {
          state: 'SUCCESS',
          status_code: 14,
          status_msg: 'Output Limit Exceeded',
        },
        runtime_error: {
          state: 'SUCCESS',
          status_code: 15,
          status_msg: 'Runtime Error',
          runtime_error: 'IndexOutOfBoundsException',
        },
        compile_error: {
          state: 'SUCCESS',
          status_code: 20,
          status_msg: 'Compile Error',
          full_compile_error: "Line 3: error: ';' expected",
        },
        run_code: {
          state: 'SUCCESS',
          status_code: 10,
          status_msg: 'Run Code Finished',
          run_success: true,
        },
      };

      const body = payloads[verdict] || payloads.accepted;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
      return;
    }

    // 3. GraphQL difficulty mock
    if (url.pathname === '/graphql') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        data: {
          question: {
            difficulty: 'Easy',
            title: 'Two Sum',
          },
        },
      }));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  });

  return server;
}
