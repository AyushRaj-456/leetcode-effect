import { DEFAULT_SETTINGS, cleanupLegacyData } from '../shared/storage.js';

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  await cleanupLegacyData();
  const { settings } = await chrome.storage.local.get('settings');
  if (!settings) await chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
  if (reason === 'install') chrome.runtime.openOptionsPage();
});
