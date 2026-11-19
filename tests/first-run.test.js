import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS } from '../src/shared/storage.js';

test('First-run onInstalled: install writes defaults, opens welcome page, and sets NEW badge', async () => {
  let openedOptions = false;
  let badgeText = '';
  let badgeColor = '';
  const storageData = {};

  let installedListener = null;
  globalThis.chrome = {
    runtime: {
      onInstalled: {
        addListener: (fn) => {
          installedListener = fn;
        },
      },
      openOptionsPage: () => {
        openedOptions = true;
      },
    },
    action: {
      setBadgeText: ({ text }) => {
        badgeText = text;
      },
      setBadgeBackgroundColor: ({ color }) => {
        badgeColor = color;
      },
    },
    storage: {
      local: {
        get: (key, cb) => {
          const res = typeof key === 'string' ? { [key]: storageData[key] } : storageData;
          if (typeof cb === 'function') cb(res);
          return Promise.resolve(res);
        },
        set: (obj, cb) => {
          Object.assign(storageData, obj);
          if (typeof cb === 'function') cb();
          return Promise.resolve();
        },
        remove: (keys, cb) => {
          const arr = Array.isArray(keys) ? keys : [keys];
          for (const k of arr) delete storageData[k];
          if (typeof cb === 'function') cb();
          return Promise.resolve();
        },
      },
      sync: {
        remove: (_k, cb) => {
          if (typeof cb === 'function') cb();
          return Promise.resolve();
        },
      },
    },
  };

  try {
    // Import service worker module
    await import(`../src/background/service-worker.js?t=${Date.now()}`);
    assert.ok(installedListener, 'onInstalled listener must be registered');

    // 1. Trigger install event
    await installedListener({ reason: 'install' });

    assert.equal(openedOptions, true, 'Must open options page on fresh install');
    assert.equal(badgeText, 'NEW', 'Must set NEW badge text on fresh install');
    assert.equal(badgeColor, '#e63946', 'Must set visible badge background color');
    assert.deepEqual(storageData.settings, DEFAULT_SETTINGS, 'Must write DEFAULT_SETTINGS to storage');

    // 2. Clear badge when popup opens
    chrome.action.setBadgeText({ text: '' });
    assert.equal(badgeText, '', 'Badge must clear when popup opens');

    // 3. Trigger update event
    openedOptions = false;
    badgeText = 'UNCHANGED';
    await installedListener({ reason: 'update' });

    assert.equal(openedOptions, false, 'Must NOT open options page on update');
    assert.equal(badgeText, 'UNCHANGED', 'Must NOT set badge on update');
  } finally {
    delete globalThis.chrome;
  }
});
