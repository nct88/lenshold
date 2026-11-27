(function (root) {
  'use strict';

  const { DEFAULT_SETTINGS, STORAGE_KEY } = root.LENS_HOLD_CONSTANTS;

  function sanitizeSettings(raw) {
    const merged = Object.assign({}, DEFAULT_SETTINGS, raw || {});
    merged.holdDurationMs = Math.max(200, Math.min(1500, Number(merged.holdDurationMs) || DEFAULT_SETTINGS.holdDurationMs));
    return merged;
  }

  async function getSettings() {
    return new Promise((resolve) => {
      if (!chrome || !chrome.storage || !chrome.storage.sync) {
        resolve(sanitizeSettings({}));
        return;
      }
      chrome.storage.sync.get([STORAGE_KEY], (res) => {
        if (chrome.runtime.lastError) {
          resolve(sanitizeSettings({}));
          return;
        }
        resolve(sanitizeSettings(res[STORAGE_KEY]));
      });
    });
  }

  async function saveSettings(partial) {
    const current = await getSettings();
    const next = sanitizeSettings(Object.assign({}, current, partial));
    return new Promise((resolve) => {
      chrome.storage.sync.set({ [STORAGE_KEY]: next }, () => {
        resolve(next);
      });
    });
  }

  function onSettingsChanged(callback) {
    if (!chrome || !chrome.storage || !chrome.storage.onChanged) return;
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'sync' && changes[STORAGE_KEY]) {
        callback(sanitizeSettings(changes[STORAGE_KEY].newValue));
      }
    });
  }

  root.LENS_HOLD_STORAGE = {
    getSettings,
    saveSettings,
    onSettingsChanged,
    sanitizeSettings
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
