// Runs in the PAGE (MAIN world) so it can observe LeetCode's own network calls.
// Intercepts fetch and XMLHttpRequest for submit requests and check polling.
// Emits safe events to the content script via window.postMessage.
(() => {
  if (window.__lcEffectsHooked) return;
  window.__lcEffectsHooked = true;

  const SUBMIT_RE = /\/(?:api\/)?problems\/[^/]+\/submit\/?/;
  const CHECK_RE = /\/submissions\/detail\/([^/]+)\/check\/?/;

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

  const handleCheck = (url, getJson) => {
    const m = CHECK_RE.exec(url);
    if (!m) return;
    const id = m[1].trim();
    if (id.toLowerCase().startsWith('runcode')) {
      console.debug('[LeetCode Effects Hook] Ignoring runcode check:', id);
      return;
    }

    getJson()
      .then((d) => {
        if (!d) return;
        // Forward all checks (PENDING, STARTED, SUCCESS) so multi-signal tracker can verify
        window.postMessage({
          source: 'leetcode-effects',
          type: 'submission-check',
          id,
          state: d.state,
          data: d,
          inSession: ourSubmissions.has(id),
          timestamp: Date.now(),
        }, window.location.origin);

        if (d.state === 'SUCCESS') {
          window.postMessage({
            source: 'leetcode-effects',
            type: 'submission-result',
            id,
            data: d,
            inSession: ourSubmissions.has(id),
            timestamp: Date.now(),
          }, window.location.origin);
        }
      })
      .catch(() => {});
  };

  const handleSubmitResponse = (getJson) => {
    getJson()
      .then((data) => {
        if (!data) return;
        // Standard REST endpoint response: { submission_id: 12345678 }
        if (data.submission_id != null) {
          registerSubmissionId(data.submission_id);
        }
        // GraphQL response: { data: { submitQuestion: { submissionId: ... } } }
        else if (data.data?.submitQuestion?.submissionId != null) {
          registerSubmissionId(data.data.submitQuestion.submissionId);
        } else if (data.data?.submitCode?.submissionId != null) {
          registerSubmissionId(data.data.submitCode.submissionId);
        }
      })
      .catch(() => {});
  };

  // Helper to extract URL string from fetch arguments
  const extractUrl = (input) => {
    if (!input) return '';
    if (typeof input === 'string') return input;
    if (typeof input.url === 'string') return input.url;
    if (typeof input.href === 'string') return input.href;
    return String(input);
  };

  // 1. Hook fetch
  const origFetch = window.fetch;
  window.fetch = function (...args) {
    const p = origFetch.apply(this, args);
    try {
      const url = extractUrl(args[0]);

      // Check if this is a submit request
      const isSubmitUrl = SUBMIT_RE.test(url);
      let isGraphqlSubmit = false;

      if (!isSubmitUrl && (url.includes('/graphql') || url.includes('/graphql/'))) {
        const body = args[1]?.body || (typeof args[0] === 'object' && args[0]?.body);
        if (typeof body === 'string' && (body.includes('submitQuestion') || body.includes('submitCode'))) {
          isGraphqlSubmit = true;
        }
      }

      if (isSubmitUrl || isGraphqlSubmit) {
        notifySubmitAction();
        p.then((r) => {
          if (r.ok) handleSubmitResponse(() => r.clone().json());
        }).catch(() => {});
      } else if (CHECK_RE.test(url)) {
        p.then((r) => handleCheck(url, () => r.clone().json())).catch(() => {});
      }
    } catch { /* never break the page */ }
    return p;
  };

  // 2. Hook XMLHttpRequest
  const origOpen = XMLHttpRequest.prototype.open;
  const origSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    this.__lcUrl = extractUrl(url);
    return origOpen.call(this, method, url, ...rest);
  };
  XMLHttpRequest.prototype.send = function (...args) {
    const url = this.__lcUrl;
    if (url) {
      if (SUBMIT_RE.test(url)) {
        notifySubmitAction();
        this.addEventListener('load', () => {
          if (this.status >= 200 && this.status < 300) {
            handleSubmitResponse(() =>
              Promise.resolve(this.responseType === 'json' ? this.response : JSON.parse(this.responseText)),
            );
          }
        });
      } else if (CHECK_RE.test(url)) {
        this.addEventListener('load', () => {
          handleCheck(url, () =>
            Promise.resolve(this.responseType === 'json' ? this.response : JSON.parse(this.responseText)),
          );
        });
      }
    }
    return origSend.apply(this, args);
  };

  // 3. User interaction listener in MAIN world (captures Submit button clicks and Ctrl+Enter)
  if (typeof document !== 'undefined') {
    document.addEventListener('click', (e) => {
      const btn = e.target?.closest?.('button, [role="button"]');
      if (!btn) return;
      const text = btn.textContent?.trim() || '';
      const locator = btn.getAttribute?.('data-e2e-locator') || '';
      const cy = btn.getAttribute?.('data-cy') || '';
      if (
        locator === 'console-submit-button' ||
        cy === 'submit-code-btn' ||
        (/^Submit$/i.test(text) && !/Run/i.test(text))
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
