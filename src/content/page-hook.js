// Runs in the PAGE (MAIN world) so it can observe LeetCode's own network calls.
// Intercepts fetch and XMLHttpRequest for submit requests, check polling, and GraphQL details.
// Emits safe events to the content script via window.postMessage.
(() => {
  if (window.__lcEffectsHooked) return;
  window.__lcEffectsHooked = true;

  const SUBMIT_RE = /\/(?:api\/)?problems\/[^/]+\/submit\/?|\/submit\/?/i;
  const CHECK_RE = /\/submissions\/detail\/([^/]+)\/check\/?/i;

  // Track submission IDs created by user's Submit action in this page session
  const ourSubmissions = new Map();

  const pruneOldSubmissions = () => {
    const now = Date.now();
    for (const [id, meta] of ourSubmissions.entries()) {
      if (now - meta.createdAt > 600000) { // 10 minutes
        ourSubmissions.delete(id);
      }
    }
  };

  const registerSubmissionId = (id) => {
    if (!id) return;
    const sId = String(id).trim();
    if (sId.toLowerCase().startsWith('runcode')) return;
    ourSubmissions.set(sId, { createdAt: Date.now() });
    pruneOldSubmissions();
    console.debug('[LeetCode Effects Hook] Registered session submission:', sId);
    window.postMessage({
      source: 'leetcode-effects',
      type: 'submission-created',
      id: sId,
      timestamp: Date.now(),
    }, window.location.origin);
  };

  const notifySubmitAction = () => {
    window.postMessage({
      source: 'leetcode-effects',
      type: 'user-submit-action',
      timestamp: Date.now(),
    }, window.location.origin);
  };

  const emitCheck = (id, d) => {
    if (!id || !d) return;
    const sId = String(id).trim();
    if (sId.toLowerCase().startsWith('runcode')) return;

    window.postMessage({
      source: 'leetcode-effects',
      type: 'submission-check',
      id: sId,
      state: d.state || 'SUCCESS',
      data: d,
      inSession: ourSubmissions.has(sId),
      timestamp: Date.now(),
    }, window.location.origin);

    if (d.state === 'SUCCESS' || d.status_code != null || d.status_msg != null) {
      window.postMessage({
        source: 'leetcode-effects',
        type: 'submission-result',
        id: sId,
        data: d,
        inSession: ourSubmissions.has(sId),
        timestamp: Date.now(),
      }, window.location.origin);
    }
  };

  const handleSubmitResponseData = (data) => {
    if (!data) return;
    if (data.submission_id != null) {
      registerSubmissionId(data.submission_id);
    } else if (data.data?.submitQuestion?.submissionId != null) {
      registerSubmissionId(data.data.submitQuestion.submissionId);
    } else if (data.data?.submitCode?.submissionId != null) {
      registerSubmissionId(data.data.submitCode.submissionId);
    } else if (data.id != null) {
      registerSubmissionId(data.id);
    }
  };

  const handleGraphqlDetailsData = (data) => {
    const details = data?.data?.submissionDetails;
    if (!details) return;
    const id = details.id || details.submissionId;
    if (!id) return;

    const payload = {
      state: 'SUCCESS',
      status_code: details.statusCode != null ? details.statusCode : (details.statusDisplay === 'Accepted' ? 10 : 11),
      status_msg: details.statusDisplay || 'Accepted',
      total_correct: details.passedTestCount,
      total_testcases: details.totalTestCount,
      status_runtime: details.runtime,
      status_memory: details.memory,
      runtime_percentile: details.runtimePercentile,
      memory_percentile: details.memoryPercentile,
      compile_error: details.compileError,
      full_compile_error: details.fullCompileError,
      question: details.question,
    };

    // Auto-register this ID so it is recognized as ours
    registerSubmissionId(id);
    emitCheck(String(id), payload);
  };

  // Helper to extract URL string from fetch arguments
  const extractUrl = (input) => {
    if (!input) return '';
    if (typeof input === 'string') return input;
    if (typeof input.url === 'string') return input.url;
    if (typeof input.href === 'string') return input.href;
    return String(input);
  };

  // 1. Hook fetch with immediate response cloning BEFORE returning to caller
  const origFetch = window.fetch;
  window.fetch = function (...args) {
    const p = origFetch.apply(this, args);
    return p.then((res) => {
      try {
        const url = extractUrl(args[0]);
        const isSubmit = SUBMIT_RE.test(url);
        const isCheck = CHECK_RE.test(url);
        const isGraphql = url.includes('/graphql') || url.includes('/graphql/');

        if (isSubmit) {
          notifySubmitAction();
          if (res.ok) {
            res.clone().json().then(handleSubmitResponseData).catch(() => {});
          }
        } else if (isCheck) {
          const m = CHECK_RE.exec(url);
          const id = m ? m[1].trim() : null;
          if (id) {
            res.clone().json().then((d) => {
              if (d) emitCheck(id, d);
            }).catch(() => {});
          }
        } else if (isGraphql) {
          const body = args[1]?.body || (typeof args[0] === 'object' && args[0]?.body);
          if (typeof body === 'string') {
            if (/submit(Question|Code)?/i.test(body)) {
              notifySubmitAction();
              if (res.ok) {
                res.clone().json().then(handleSubmitResponseData).catch(() => {});
              }
            } else if (body.includes('submissionDetails')) {
              if (res.ok) {
                res.clone().json().then(handleGraphqlDetailsData).catch(() => {});
              }
            }
          }
        }
      } catch {
        /* never break the page */
      }
      return res;
    });
  };

  // 2. Hook XMLHttpRequest
  const origOpen = XMLHttpRequest.prototype.open;
  const origSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    this.__lcUrl = extractUrl(url);
    return origOpen.call(this, method, url, ...rest);
  };
  XMLHttpRequest.prototype.send = function (body, ...rest) {
    const url = this.__lcUrl;
    if (url) {
      const isSubmit = SUBMIT_RE.test(url);
      const isCheck = CHECK_RE.test(url);
      const isGraphql = url.includes('/graphql') || url.includes('/graphql/');

      if (isSubmit) {
        notifySubmitAction();
        this.addEventListener('load', () => {
          if (this.status >= 200 && this.status < 300) {
            try {
              const data = this.responseType === 'json' ? this.response : JSON.parse(this.responseText);
              handleSubmitResponseData(data);
            } catch { /* ignore */ }
          }
        });
      } else if (isCheck) {
        const m = CHECK_RE.exec(url);
        const id = m ? m[1].trim() : null;
        if (id) {
          this.addEventListener('load', () => {
            try {
              const d = this.responseType === 'json' ? this.response : JSON.parse(this.responseText);
              if (d) emitCheck(id, d);
            } catch { /* ignore */ }
          });
        }
      } else if (isGraphql && typeof body === 'string') {
        if (/submit(Question|Code)?/i.test(body)) {
          notifySubmitAction();
          this.addEventListener('load', () => {
            if (this.status >= 200 && this.status < 300) {
              try {
                const data = this.responseType === 'json' ? this.response : JSON.parse(this.responseText);
                handleSubmitResponseData(data);
              } catch { /* ignore */ }
            }
          });
        } else if (body.includes('submissionDetails')) {
          this.addEventListener('load', () => {
            if (this.status >= 200 && this.status < 300) {
              try {
                const data = this.responseType === 'json' ? this.response : JSON.parse(this.responseText);
                handleGraphqlDetailsData(data);
              } catch { /* ignore */ }
            }
          });
        }
      }
    }
    return origSend.call(this, body, ...rest);
  };

  // 3. User interaction listener in MAIN world
  if (typeof document !== 'undefined') {
    document.addEventListener('click', (e) => {
      const btn = e.target?.closest?.('button, [role="button"]');
      if (!btn) return;
      const text = btn.textContent?.trim() || '';
      const aria = btn.getAttribute?.('aria-label') || '';
      const title = btn.getAttribute?.('title') || '';
      const locator = btn.getAttribute?.('data-e2e-locator') || '';
      const cy = btn.getAttribute?.('data-cy') || '';
      if (
        locator === 'console-submit-button' ||
        cy === 'submit-code-btn' ||
        ((/\bSubmit\b/i.test(text) || /\bSubmit\b/i.test(aria) || /\bSubmit\b/i.test(title)) && !/\bRun\b/i.test(text))
      ) {
        notifySubmitAction();
      }
    }, true);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        notifySubmitAction();
      }
    }, true);
  }

  // 4. Handshake with content script
  const sendHandshake = () => {
    window.postMessage({
      source: 'leetcode-effects',
      type: 'page-hook-installed',
      timestamp: Date.now(),
    }, window.location.origin);
  };

  sendHandshake();

  window.addEventListener('message', (e) => {
    if (e.source !== window || e.origin !== window.location.origin) return;
    if (e.data?.source === 'leetcode-effects' && e.data?.type === 'page-hook-ping') {
      window.postMessage({
        source: 'leetcode-effects',
        type: 'page-hook-pong',
        timestamp: Date.now(),
      }, window.location.origin);
    }
  });
})();
