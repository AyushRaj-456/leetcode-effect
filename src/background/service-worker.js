import { DEFAULT_SETTINGS } from '../shared/storage.js';

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  const { settings } = await chrome.storage.local.get('settings');
  if (!settings) await chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
  if (reason === 'install') chrome.runtime.openOptionsPage();
});
