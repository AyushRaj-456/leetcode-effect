// Runs in the PAGE (MAIN world) so it can observe LeetCode's own network calls.
// Intercepts fetch and XMLHttpRequest for submit requests, check polling, and GraphQL details.
// Emits safe events to the content script via window.postMessage.
(() => {
  if (window.__lcEffectsHooked) return;
  window.__lcEffectsHooked = true;

  const SUBMIT_RE = /\/(?:api\/)?problems\/[^/]+\/submit\/?|\/submit\/?/i;
  const CHECK_RE = /\/submissions\/(?:detail\/)?([^/]+)\/check\/?|\/submissions\/check\/([^/]+)\/?/i;

  // Track submission IDs created by user's Submit action in this page session
  const ourSubmissions = new Map();
  let lastUserSubmitTime = 0;
  let pendingSubmitInitiated = false;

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
    }, '*');
  };

  const notifySubmitAction = () => {
    lastUserSubmitTime = Date.now();
    pendingSubmitInitiated = true;
    window.postMessage({
      source: 'leetcode-effects',
      type: 'user-submit-action',
      timestamp: Date.now(),
    }, '*');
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
    }, '*');

    if (d.state === 'SUCCESS' || d.status_code != null || d.status_msg != null) {
      window.postMessage({
        source: 'leetcode-effects',
        type: 'submission-result',
        id: sId,
        data: d,
        inSession: ourSubmissions.has(sId),
        timestamp: Date.now(),
      }, '*');
    }
  };

  const handleSubmitResponseData = (data) => {
    if (!data) return;
    let subId = null;
    if (data.submission_id != null) {
      subId = data.submission_id;
    } else if (data.submissionId != null) {
      subId = data.submissionId;
    } else if (data.data?.submitQuestion?.submissionId != null) {
      subId = data.data.submitQuestion.submissionId;
    } else if (data.data?.submitCode?.submissionId != null) {
      subId = data.data.submitCode.submissionId;
    } else if (data.data?.submit?.submissionId != null) {
      subId = data.data.submit.submissionId;
    } else if (data.data?.submit?.id != null) {
      subId = data.data.submit.id;
    } else if (data.id != null) {
      subId = data.id;
    }
    if (subId) {
      lastUserSubmitTime = Date.now();
      pendingSubmitInitiated = true;
      registerSubmissionId(subId);
    }
  };

  const handleGraphqlDetailsData = (data, reqId = null) => {
    const details = data?.data?.submissionDetails || data?.data?.submissionDetail || data?.data?.submission;
    if (!details) return;

    // 1. Direct from details
    let id = details.id || details.submissionId;
    // 2. From GraphQL request variables if available
    if (!id && reqId) id = reqId;
    // 3. From most recent session submission in ourSubmissions
    if (!id && ourSubmissions.size > 0) {
      id = Array.from(ourSubmissions.keys()).pop();
    }
    if (!id) return;
    const sId = String(id).trim();

    // Strict Golden Rule: NEVER trigger without a genuine user-initiated submission!
    // A submission is ONLY ours if it was registered from a submit request in this session.
    // If the user clicked Submit and then immediately clicked an older submission before the
    // new result arrived, that older submission must NOT be registered or emitted!
    if (!ourSubmissions.has(sId)) {
      console.debug('[LeetCode Effects Hook] Dropped GraphQL details: not in session submissions:', sId);
      return;
    }

    // Check if LeetCode is still judging/pending
    const display = (details.statusDisplay || details.statusMsg || details.status || '').trim().toLowerCase();
    if (display === 'pending' || display === 'judging' || (details.statusCode == null && !display)) {
      emitCheck(sId, { state: 'PENDING', ...details });
      return;
    }

    const STATUS_CODE_TO_MSG = {
      10: 'Accepted',
      11: 'Wrong Answer',
      12: 'Memory Limit Exceeded',
      13: 'Output Limit Exceeded',
      14: 'Time Limit Exceeded',
      15: 'Runtime Error',
      16: 'Internal Error',
      20: 'Compile Error',
      30: 'Time Limit Exceeded',
    };

    let statusCode = null;
    if (details.statusCode != null && Number(details.statusCode) > 0) {
      statusCode = Number(details.statusCode);
    } else if (display === 'accepted' || display.includes('accept')) {
      statusCode = 10;
    } else if (display.includes('wrong')) {
      statusCode = 11;
    } else if (display.includes('compile')) {
      statusCode = 20;
    } else if (display.includes('runtime')) {
      statusCode = 15;
    } else if (display.includes('time')) {
      statusCode = 14;
    } else if (display.includes('memory')) {
      statusCode = 12;
    } else if (display.includes('output')) {
      statusCode = 13;
    }

    const statusMsg = (statusCode === 10 && (!details.statusDisplay || display.includes('accept')))
      ? (details.statusDisplay || 'Accepted')
      : (details.statusDisplay || (statusCode != null ? STATUS_CODE_TO_MSG[statusCode] : null) || 'Unknown');

    const payload = {
      state: 'SUCCESS',
      status_code: statusCode,
      status_msg: statusMsg,
      total_correct: details.totalCorrect ?? details.passedTestCount,
      total_testcases: details.totalTestcases ?? details.totalTestCount,
      status_runtime: typeof details.runtime === 'number' ? `${details.runtime} ms` : (details.runtime || details.status_runtime || details.runtimeDisplay),
      status_memory: typeof details.memory === 'number' ? `${(details.memory / 1024 / 1024).toFixed(1)} MB` : (details.memory || details.status_memory || details.memoryDisplay),
      runtime_percentile: details.runtimePercentile,
      memory_percentile: details.memoryPercentile,
      compile_error: details.compileError,
      full_compile_error: details.fullCompileError,
      question: details.question,
    };

    emitCheck(sId, payload);
  };

  // Helper to extract URL string from fetch arguments
  const extractUrl = (input) => {
    if (!input) return '';
    if (typeof input === 'string') return input;
    if (typeof input.url === 'string') return input.url;
    if (typeof input.href === 'string') return input.href;
    return String(input);
  };

  // History navigation: Do NOT auto-register submission IDs from URLs,
  // because clicking historical submissions pushes past submission URLs.
  if (typeof history !== 'undefined') {
    const origPush = history.pushState;
    history.pushState = function (...args) {
      return origPush.apply(this, args);
    };
    const origReplace = history.replaceState;
    history.replaceState = function (...args) {
      return origReplace.apply(this, args);
    };
  }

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
          const id = m ? (m[1] || m[2])?.trim() : null;
          if (id) {
            res.clone().json().then((d) => {
              if (d) emitCheck(id, d);
            }).catch(() => {});
          }
        } else if (isGraphql) {
          const body = args[1]?.body || (typeof args[0] === 'object' && args[0]?.body);
          let reqId = null;
          if (typeof body === 'string') {
            try {
              const parsed = JSON.parse(body);
              if (Array.isArray(parsed)) {
                for (const item of parsed) {
                  const id = item?.variables?.submissionId || item?.variables?.id;
                  if (id) { reqId = id; break; }
                }
              } else if (parsed && typeof parsed === 'object') {
                reqId = parsed.variables?.submissionId || parsed.variables?.id;
              }
            } catch { /* ignore */ }
          }
          if (res.ok) {
            res.clone().json().then((data) => {
              if (!data) return;
              if (Array.isArray(data)) {
                for (const item of data) {
                  if (item?.data?.submitQuestion || item?.data?.submitCode || item?.submission_id != null) {
                    notifySubmitAction();
                    handleSubmitResponseData(item);
                  } else if (item?.data?.submissionDetails || item?.data?.submissionDetail || item?.data?.submission) {
                    handleGraphqlDetailsData(item, reqId);
                  }
                }
              } else if (data && typeof data === 'object') {
                if (data.data?.submitQuestion || data.data?.submitCode || data.submission_id != null) {
                  notifySubmitAction();
                  handleSubmitResponseData(data);
                } else if (data.data?.submissionDetails || data.data?.submissionDetail || data.data?.submission) {
                  handleGraphqlDetailsData(data, reqId);
                }
              }
            }).catch(() => {});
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
        const id = m ? (m[1] || m[2])?.trim() : null;
        if (id) {
          this.addEventListener('load', () => {
            try {
              const d = this.responseType === 'json' ? this.response : JSON.parse(this.responseText);
              if (d) emitCheck(id, d);
            } catch { /* ignore */ }
          });
        }
      } else if (isGraphql) {
        let reqId = null;
        if (typeof body === 'string') {
          try {
            const parsed = JSON.parse(body);
            if (Array.isArray(parsed)) {
              for (const item of parsed) {
                const id = item?.variables?.submissionId || item?.variables?.id;
                if (id) { reqId = id; break; }
              }
            } else if (parsed && typeof parsed === 'object') {
              reqId = parsed.variables?.submissionId || parsed.variables?.id;
            }
          } catch { /* ignore */ }
        }
        this.addEventListener('load', () => {
          if (this.status >= 200 && this.status < 300) {
            try {
              const data = this.responseType === 'json' ? this.response : JSON.parse(this.responseText);
              if (Array.isArray(data)) {
                for (const item of data) {
                  if (item?.data?.submitQuestion || item?.data?.submitCode || item?.submission_id != null) {
                    notifySubmitAction();
                    handleSubmitResponseData(item);
                  } else if (item?.data?.submissionDetails || item?.data?.submissionDetail || item?.data?.submission) {
                    handleGraphqlDetailsData(item, reqId);
                  }
                }
              } else if (data && typeof data === 'object') {
                if (data?.data?.submitQuestion || data?.data?.submitCode || data?.submission_id != null) {
                  notifySubmitAction();
                  handleSubmitResponseData(data);
                } else if (data?.data?.submissionDetails || data?.data?.submissionDetail || data?.data?.submission) {
                  handleGraphqlDetailsData(data, reqId);
                }
              }
            } catch { /* ignore */ }
          }
        });
      }
    }
    return origSend.call(this, body, ...rest);
  };

  // 3. User interaction listener in MAIN world
  if (typeof document !== 'undefined') {
    const isSubmitEl = (el) => {
      let curr = el;
      for (let i = 0; i < 6 && curr && curr !== document.body; i++) {
        const loc = curr.getAttribute?.('data-e2e-locator') || '';
        const cy = curr.getAttribute?.('data-cy') || '';
        if (loc === 'console-submit-button' || cy === 'submit-code-btn') return true;
        const text = (curr.textContent || '').trim();
        const aria = curr.getAttribute?.('aria-label') || '';
        const title = curr.getAttribute?.('title') || '';
        if (
          (/\bSubmit\b/i.test(text) || /\bSubmit\b/i.test(aria) || /\bSubmit\b/i.test(title)) &&
          !/\bRun\b/i.test(text) && !/\bRun\b/i.test(aria)
        ) {
          if (text.length < 60) return true;
        }
        curr = curr.parentElement;
      }
      return false;
    };

    document.addEventListener('click', (e) => {
      if (e.target && isSubmitEl(e.target)) {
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
    }, '*');
  };

  sendHandshake();

  window.addEventListener('message', (e) => {
    if (e.source !== window) return;
    if (e.data?.source === 'leetcode-effects') {
      if (e.data?.type === 'page-hook-ping') {
        window.postMessage({
          source: 'leetcode-effects',
          type: 'page-hook-pong',
          timestamp: Date.now(),
        }, '*');
      } else if (e.data?.type === 'reset-tracking') {
        ourSubmissions.clear();
        lastUserSubmitTime = 0;
        pendingSubmitInitiated = false;
        console.debug('[LeetCode Effects Hook] Reset session submissions on SPA navigation');
      }
    }
  });
})();
