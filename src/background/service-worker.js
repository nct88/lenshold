'use strict';

importScripts('../shared/constants.js', '../shared/storage.js');

const { getSettings } = globalThis.LENS_HOLD_STORAGE;

let companionWindowId = null;

function createContextMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'lenshold-search-region',
      title: 'LensHold: Cắt vùng & Tìm hình ảnh / Video',
      contexts: ['page', 'image', 'video', 'selection']
    });
    chrome.contextMenus.create({
      id: 'lenshold-translate-screen',
      title: 'LensHold: Mở bảng dịch trang đang hiển thị',
      contexts: ['page', 'image', 'video', 'selection']
    });
  });
}

chrome.runtime.onInstalled.addListener(() => {
  createContextMenus();
});

chrome.runtime.onStartup.addListener(() => {
  createContextMenus();
});

async function ensureContentScriptAndTrigger(tabId, payload) {
  try {
    await chrome.tabs.sendMessage(tabId, payload);
    return { ok: true };
  } catch (_err) {
    try {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: [
          'src/shared/constants.js',
          'src/shared/storage.js',
          'src/content/content.js'
        ]
      });
      await new Promise((r) => setTimeout(r, 80));
      await chrome.tabs.sendMessage(tabId, payload);
      return { ok: true };
    } catch (injectErr) {
      return {
        ok: false,
        error: 'Trang này không cho phép chạy tiện ích (ví dụ chrome:// hoặc Chrome Web Store).'
      };
    }
  }
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab || !tab.id) return;
  if (info.menuItemId === 'lenshold-search-region') {
    await ensureContentScriptAndTrigger(tab.id, {
      type: 'OPEN_OVERLAY',
      mode: 'search',
      source: 'context_menu'
    });
  } else if (info.menuItemId === 'lenshold-translate-screen') {
    await ensureContentScriptAndTrigger(tab.id, {
      type: 'OPEN_OVERLAY',
      mode: 'translate',
      source: 'context_menu'
    });
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) return;

  if (command === 'open-overlay') {
    await ensureContentScriptAndTrigger(tab.id, {
      type: 'OPEN_OVERLAY',
      mode: 'search',
      source: 'command'
    });
  } else if (command === 'quick-translate') {
    await ensureContentScriptAndTrigger(tab.id, {
      type: 'OPEN_OVERLAY',
      mode: 'translate',
      source: 'command'
    });
  }
});

async function openResultUrl(url, senderTab, openMode) {
  if (openMode === 'side_window') {
    try {
      if (companionWindowId !== null) {
        try {
          const existing = await chrome.windows.get(companionWindowId, { populate: true });
          if (existing && existing.tabs && existing.tabs[0]) {
            await chrome.tabs.update(existing.tabs[0].id, { url, active: true });
            await chrome.windows.update(companionWindowId, { focused: true });
            return { ok: true, windowId: companionWindowId };
          }
        } catch (_notFound) {
          companionWindowId = null;
        }
      }

      const hostWin = senderTab && senderTab.windowId
        ? await chrome.windows.get(senderTab.windowId)
        : await chrome.windows.getLastFocused();

      const hostLeft = typeof hostWin.left === 'number' ? hostWin.left : 0;
      const hostTop = typeof hostWin.top === 'number' ? hostWin.top : 0;
      const hostWidth = typeof hostWin.width === 'number' ? hostWin.width : 1280;
      const hostHeight = typeof hostWin.height === 'number' ? hostWin.height : 800;

      const panelWidth = Math.min(520, Math.max(420, Math.round(hostWidth * 0.35)));
      const panelHeight = Math.max(540, hostHeight - 72);
      const panelLeft = Math.max(0, hostLeft + hostWidth - panelWidth - 14);
      const panelTop = Math.max(0, hostTop + 44);

      const created = await chrome.windows.create({
        url,
        type: 'popup',
        width: panelWidth,
        height: panelHeight,
        left: panelLeft,
        top: panelTop,
        focused: true
      });
      companionWindowId = created.id;
      return { ok: true, windowId: created.id };
    } catch (_winErr) {
      // Fallback to new tab if popup creation fails
    }
  }

  const createOpts = { url, active: true };
  if (senderTab && typeof senderTab.index === 'number') {
    createOpts.index = senderTab.index + 1;
  }
  const tab = await chrome.tabs.create(createOpts);
  return { ok: true, tabId: tab.id };
}

chrome.windows.onRemoved.addListener((winId) => {
  if (winId === companionWindowId) {
    companionWindowId = null;
  }
});

async function translateSingleText(text, targetLang) {
  const endpoint = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t`;
  const body = new URLSearchParams({ q: text });
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
    },
    body: body.toString()
  });

  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status}`);
  }

  const data = await resp.json();
  const segments = Array.isArray(data[0]) ? data[0] : [];
  const translated = segments.map((seg) => (Array.isArray(seg) && seg[0] ? seg[0] : '')).join('');
  const detectedLang = typeof data[2] === 'string' ? data[2] : 'auto';
  return { translated: translated || text, detectedLang };
}

async function translateBatch(items, targetLang) {
  const cache = new Map();
  const results = new Array(items.length);
  const langCounts = {};
  const concurrency = 6;
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const idx = cursor++;
      const item = items[idx];
      const clean = (item.text || '').trim();
      if (!clean) {
        results[idx] = { id: item.id, original: '', translated: '', detectedLang: 'auto' };
        continue;
      }

      if (cache.has(clean)) {
        const cached = cache.get(clean);
        results[idx] = {
          id: item.id,
          original: clean,
          translated: cached.translated,
          detectedLang: cached.detectedLang
        };
        continue;
      }

      try {
        const out = await translateSingleText(clean, targetLang);
        cache.set(clean, out);
        if (out.detectedLang && out.detectedLang !== 'auto') {
          langCounts[out.detectedLang] = (langCounts[out.detectedLang] || 0) + 1;
        }
        results[idx] = {
          id: item.id,
          original: clean,
          translated: out.translated,
          detectedLang: out.detectedLang
        };
      } catch (err) {
        results[idx] = {
          id: item.id,
          original: clean,
          translated: clean,
          detectedLang: 'auto',
          error: err.message
        };
      }
    }
  }

  const workers = [];
  for (let i = 0; i < Math.min(concurrency, items.length); i++) {
    workers.push(worker());
  }
  await Promise.all(workers);

  let dominantLang = 'auto';
  let maxCount = 0;
  for (const [lang, count] of Object.entries(langCounts)) {
    if (count > maxCount) {
      maxCount = count;
      dominantLang = lang;
    }
  }

  return { ok: true, detectedLang: dominantLang, results };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || !message.type) return false;

  if (message.type === 'CAPTURE_TAB') {
    const windowId = sender.tab ? sender.tab.windowId : undefined;
    chrome.tabs.captureVisibleTab(windowId, { format: 'png' }, (dataUrl) => {
      if (chrome.runtime.lastError || !dataUrl) {
        sendResponse({
          ok: false,
          error: chrome.runtime.lastError ? chrome.runtime.lastError.message : 'Không thể chụp màn hình tab hiện tại.'
        });
      } else {
        sendResponse({ ok: true, dataUrl });
      }
    });
    return true;
  }

  if (message.type === 'SEARCH_IMAGE') {
    (async () => {
      try {
        const settings = await getSettings();
        const openMode = message.openMode || settings.openMode;
        const jobId = `lh_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const jobPayload = {
          dataUrl: message.dataUrl,
          engine: message.engine || settings.defaultEngine,
          targetLang: message.targetLang || settings.targetLang,
          viewportWidth: message.viewportWidth || 1280,
          viewportHeight: message.viewportHeight || 800,
          queryText: message.queryText || '',
          createdAt: Date.now()
        };

        const storageArea = chrome.storage.session || chrome.storage.local;
        await storageArea.set({ [jobId]: jobPayload });

        const uploadUrl = chrome.runtime.getURL(`src/upload/upload.html?id=${encodeURIComponent(jobId)}`);
        const res = await openResultUrl(uploadUrl, sender.tab, openMode);
        sendResponse(res);
      } catch (err) {
        sendResponse({ ok: false, error: err.message || 'Lỗi khi gửi ảnh tìm kiếm.' });
      }
    })();
    return true;
  }

  if (message.type === 'TRANSLATE_BATCH') {
    (async () => {
      try {
        const items = Array.isArray(message.items) ? message.items.slice(0, 36) : [];
        const targetLang = message.targetLang || 'vi';
        if (items.length === 0) {
          sendResponse({ ok: true, detectedLang: 'auto', results: [] });
          return;
        }
        const res = await translateBatch(items, targetLang);
        sendResponse(res);
      } catch (err) {
        sendResponse({ ok: false, error: err.message || 'Không thể dịch văn bản lúc này.' });
      }
    })();
    return true;
  }

  if (message.type === 'OPEN_URL') {
    (async () => {
      try {
        const settings = await getSettings();
        const openMode = message.openMode || settings.openMode;
        const res = await openResultUrl(message.url, sender.tab, openMode);
        sendResponse(res);
      } catch (err) {
        sendResponse({ ok: false, error: err.message });
      }
    })();
    return true;
  }

  if (message.type === 'TRIGGER_ACTIVE_TAB') {
    (async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.id) {
        sendResponse({ ok: false, error: 'Không tìm thấy tab đang hoạt động.' });
        return;
      }
      const res = await ensureContentScriptAndTrigger(tab.id, {
        type: 'OPEN_OVERLAY',
        mode: message.mode || 'search',
        source: 'popup'
      });
      sendResponse(res);
    })();
    return true;
  }

  return false;
});
