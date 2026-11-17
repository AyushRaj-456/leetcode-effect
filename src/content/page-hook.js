// Runs in the PAGE (MAIN world) so it can observe LeetCode's own network calls.
// It only forwards the result of /submissions/detail/<id>/check/ to the content script.
// No code or personal data is read beyond the verdict JSON LeetCode already returns.
(() => {
  if (window.__lcEffectsHooked) return;
  window.__lcEffectsHooked = true;

  const CHECK_RE = /\/submissions\/detail\/([^/]+)\/check\/?/;
  const emit = (id, data) =>
    window.postMessage({ source: 'leetcode-effects', type: 'submission-result', id, data }, window.location.origin);

  const handle = (url, getJson) => {
    const m = CHECK_RE.exec(url);
    if (!m) return;
    getJson()
      .then((d) => { if (d && d.state === 'SUCCESS') emit(m[1], d); })
      .catch(() => {});
  };

  const origFetch = window.fetch;
  window.fetch = function (...args) {
    const p = origFetch.apply(this, args);
    try {
      const url = typeof args[0] === 'string' ? args[0] : (args[0]?.url || args[0]?.href || '');
      if (CHECK_RE.test(url)) p.then((r) => handle(url, () => r.clone().json())).catch(() => {});
    } catch { /* never break the page */ }
    return p;
  };

  const origOpen = XMLHttpRequest.prototype.open;
  const origSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    this.__lcUrl = String(url);
    return origOpen.call(this, method, url, ...rest);
  };
  XMLHttpRequest.prototype.send = function (...args) {
    if (this.__lcUrl && CHECK_RE.test(this.__lcUrl)) {
      this.addEventListener('load', () => {
        handle(this.__lcUrl, () =>
          Promise.resolve(
            this.responseType === 'json' ? this.response : JSON.parse(this.responseText),
          ),
        );
      });
    }
    return origSend.apply(this, args);
  };
})();
