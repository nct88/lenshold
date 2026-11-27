'use strict';

(function () {
  const { SEARCH_ENGINES, LANGUAGES } = globalThis.LENS_HOLD_CONSTANTS;
  const { getSettings, saveSettings } = globalThis.LENS_HOLD_STORAGE;

  const els = {
    enabledToggle: document.getElementById('enabledToggle'),
    launchSearchBtn: document.getElementById('launchSearchBtn'),
    launchTranslateBtn: document.getElementById('launchTranslateBtn'),
    statusBanner: document.getElementById('statusBanner'),
    triggerButton: document.getElementById('triggerButton'),
    holdScope: document.getElementById('holdScope'),
    holdDuration: document.getElementById('holdDuration'),
    holdDurationVal: document.getElementById('holdDurationVal'),
    autoPauseVideo: document.getElementById('autoPauseVideo'),
    defaultEngine: document.getElementById('defaultEngine'),
    targetLang: document.getElementById('targetLang'),
    openMode: document.getElementById('openMode'),
    showHomePill: document.getElementById('showHomePill'),
    homePillPosition: document.getElementById('homePillPosition'),
    pillPosRow: document.getElementById('pillPosRow')
  };

  function populateSelects() {
    els.defaultEngine.innerHTML = SEARCH_ENGINES.map(
      (eng) => `<option value="${eng.id}">${eng.name}</option>`
    ).join('');

    els.targetLang.innerHTML = LANGUAGES.map(
      (lang) => `<option value="${lang.code}">${lang.label}</option>`
    ).join('');
  }

  function showError(msg) {
    els.statusBanner.textContent = msg;
    els.statusBanner.classList.add('visible');
  }

  async function triggerActiveTab(mode) {
    els.statusBanner.classList.remove('visible');
    const resp = await chrome.runtime.sendMessage({
      type: 'TRIGGER_ACTIVE_TAB',
      mode
    });
    if (resp && resp.ok) {
      window.close();
    } else {
      showError(resp && resp.error ? resp.error : 'Không thể mở trên trang này.');
    }
  }

  async function init() {
    populateSelects();
    const s = await getSettings();

    els.enabledToggle.checked = s.enabled;
    els.triggerButton.value = s.triggerButton;
    els.holdScope.value = s.holdScope;
    els.holdDuration.value = String(s.holdDurationMs);
    els.holdDurationVal.textContent = `${s.holdDurationMs} ms`;
    els.autoPauseVideo.checked = s.autoPauseVideo;
    els.defaultEngine.value = s.defaultEngine;
    els.targetLang.value = s.targetLang;
    els.openMode.value = s.openMode;
    els.showHomePill.checked = s.showHomePill;
    els.homePillPosition.value = s.homePillPosition;
    els.pillPosRow.style.display = s.showHomePill ? 'flex' : 'none';

    els.launchSearchBtn.addEventListener('click', () => triggerActiveTab('search'));
    els.launchTranslateBtn.addEventListener('click', () => triggerActiveTab('translate'));

    els.enabledToggle.addEventListener('change', () => {
      saveSettings({ enabled: els.enabledToggle.checked });
    });

    els.triggerButton.addEventListener('change', () => {
      saveSettings({ triggerButton: els.triggerButton.value });
    });

    els.holdScope.addEventListener('change', () => {
      saveSettings({ holdScope: els.holdScope.value });
    });

    els.holdDuration.addEventListener('input', () => {
      els.holdDurationVal.textContent = `${els.holdDuration.value} ms`;
    });
    els.holdDuration.addEventListener('change', () => {
      saveSettings({ holdDurationMs: Number(els.holdDuration.value) });
    });

    els.autoPauseVideo.addEventListener('change', () => {
      saveSettings({ autoPauseVideo: els.autoPauseVideo.checked });
    });

    els.defaultEngine.addEventListener('change', () => {
      saveSettings({ defaultEngine: els.defaultEngine.value });
    });

    els.targetLang.addEventListener('change', () => {
      saveSettings({ targetLang: els.targetLang.value });
    });

    els.openMode.addEventListener('change', () => {
      saveSettings({ openMode: els.openMode.value });
    });

    els.showHomePill.addEventListener('change', () => {
      const visible = els.showHomePill.checked;
      els.pillPosRow.style.display = visible ? 'flex' : 'none';
      saveSettings({ showHomePill: visible });
    });

    els.homePillPosition.addEventListener('change', () => {
      saveSettings({ homePillPosition: els.homePillPosition.value });
    });
  }

  init();
})();
