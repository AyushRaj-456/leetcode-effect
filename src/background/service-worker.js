import { DEFAULT_SETTINGS, cleanupLegacyData, migrateSettings } from '../shared/storage.js';

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  await cleanupLegacyData();
  if (reason === 'install') {
    await chrome.storage.local.set({ settings: { ...DEFAULT_SETTINGS } });
    if (chrome.action?.setBadgeText) {
      chrome.action.setBadgeText({ text: 'NEW' });
      if (chrome.action.setBadgeBackgroundColor) {
        chrome.action.setBadgeBackgroundColor({ color: '#e63946' });
      }
    }
    chrome.runtime.openOptionsPage();
  } else {
    const { settings } = await chrome.storage.local.get('settings');
    const migrated = migrateSettings(settings);
    await chrome.storage.local.set({ settings: migrated });
  }
});
