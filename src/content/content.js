'use strict';

(function () {
  if (window.__LENS_HOLD_INITIALIZED__) return;
  window.__LENS_HOLD_INITIALIZED__ = true;

  const { DEFAULT_SETTINGS, SEARCH_ENGINES, LANGUAGES } = globalThis.LENS_HOLD_CONSTANTS;
  const { getSettings, saveSettings, onSettingsChanged } = globalThis.LENS_HOLD_STORAGE;

  // ==================== SVG ICONS (Monochrome 1.75px stroke) ====================
  const ICONS = {
    lens: `<svg class="lh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V6a2 2 0 0 1 2-2h3"/><path d="M15 4h3a2 2 0 0 1 2 2v3"/><path d="M20 15v3a2 2 0 0 1-2 2h-3"/><path d="M9 20H6a2 2 0 0 1-2-2v-3"/><circle cx="12" cy="12" r="3.2"/><circle cx="17.2" cy="17.2" r="1.2" fill="currentColor" stroke="none"/></svg>`,
    search: `<svg class="lh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
    crop: `<svg class="lh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/></svg>`,
    circle: `<svg class="lh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 8.5 6"/><path d="M16 3h5v5"/></svg>`,
    translate: `<svg class="lh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>`,
    copy: `<svg class="lh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    download: `<svg class="lh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    close: `<svg class="lh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    video: `<svg class="lh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="15" height="14" rx="2"/><polygon points="22 7 17 10.5 17 13.5 22 17 22 7"/></svg>`,
    camera: `<svg class="lh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
    globe: `<svg class="lh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    windowMode: `<svg class="lh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="15" y1="4" x2="15" y2="20"/></svg>`,
    play: `<svg class="lh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    pause: `<svg class="lh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`
  };

  // ==================== STATE ====================
  let settings = Object.assign({}, DEFAULT_SETTINGS);
  let shadowHost = null;
  let shadowRoot = null;
  let ui = {};

  let isOverlayOpen = false;
  let capturedDataUrl = null;
  let capturedImage = null;
  let selectMode = 'box'; // 'box' | 'circle'
  let currentEngine = DEFAULT_SETTINGS.defaultEngine;
  let targetLang = DEFAULT_SETTINGS.targetLang;
  let openMode = DEFAULT_SETTINGS.openMode;

  let selectionRect = null; // { x, y, w, h } in CSS viewport pixels
  let activeVideo = null;
  let videoWasPlaying = false;
  let previousBodyOverflow = '';

  // Hold detection state
  let holdState = null;
  let suppressNextClick = false;
  let suppressNextContextMenu = false;

  // Drawing / Resizing state
  let dragState = null;
  let lassoPoints = [];

  // Translation & Find state
  let arOverlayEnabled = true;
  let lastTranslations = [];
  let findMatches = [];
  let currentFindIndex = -1;
  let toastTimer = null;

  // ==================== UTILITIES ====================
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function formatSeconds(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const total = Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function showToast(msg, durationMs = 2400) {
    ensureUI();
    ui.toast.textContent = msg;
    ui.toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      ui.toast.classList.remove('visible');
    }, durationMs);
  }

  function isEditableTarget(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (el.isContentEditable) return true;
    return Boolean(el.closest && el.closest('input, textarea, select, [contenteditable="true"]'));
  }

  function clampRectToViewport(rect) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const x1 = clamp(rect.left, 0, vw);
    const y1 = clamp(rect.top, 0, vh);
    const x2 = clamp(rect.right, 0, vw);
    const y2 = clamp(rect.bottom, 0, vh);
    return {
      x: Math.round(x1),
      y: Math.round(y1),
      w: Math.round(x2 - x1),
      h: Math.round(y2 - y1)
    };
  }

  function findMediaAtPoint(clientX, clientY) {
    const elements = document.elementsFromPoint(clientX, clientY);
    for (const el of elements) {
      if (!el || el === shadowHost || (shadowHost && shadowHost.contains(el))) continue;
      const tag = el.tagName;

      if (tag === 'VIDEO') {
        const rect = el.getBoundingClientRect();
        if (rect.width >= 40 && rect.height >= 40) {
          // Avoid triggering when user holds on bottom native control bar
          if (el.controls && rect.height > 140 && clientY > rect.bottom - 46) {
            return null;
          }
          return { element: el, kind: 'video', rect: clampRectToViewport(rect) };
        }
      }

      if (tag === 'IMG') {
        const rect = el.getBoundingClientRect();
        if (rect.width >= 36 && rect.height >= 36 && el.naturalWidth > 0) {
          return { element: el, kind: 'image', rect: clampRectToViewport(rect) };
        }
      }

      if (tag === 'CANVAS') {
        const rect = el.getBoundingClientRect();
        if (rect.width >= 44 && rect.height >= 44) {
          return { element: el, kind: 'canvas', rect: clampRectToViewport(rect) };
        }
      }

      if (tag === 'SVG') {
        const rect = el.getBoundingClientRect();
        if (rect.width >= 64 && rect.height >= 64) {
          return { element: el, kind: 'svg', rect: clampRectToViewport(rect) };
        }
      }

      if (tag !== 'HTML' && tag !== 'BODY') {
        const style = window.getComputedStyle(el);
        const bg = style.backgroundImage;
        if (bg && bg !== 'none' && bg.includes('url(')) {
          const rect = el.getBoundingClientRect();
          if (rect.width >= 56 && rect.height >= 56 && rect.width <= window.innerWidth * 0.96) {
            return { element: el, kind: 'bg', rect: clampRectToViewport(rect) };
          }
        }
      }
    }
    return null;
  }

  function findLargestVisibleVideo() {
    const videos = Array.from(document.querySelectorAll('video'));
    let best = null;
    let bestArea = 0;
    for (const v of videos) {
      const r = v.getBoundingClientRect();
      const clamped = clampRectToViewport(r);
      const area = clamped.w * clamped.h;
      if (area > bestArea && clamped.w >= 120 && clamped.h >= 80 && v.readyState >= 2) {
        bestArea = area;
        best = v;
      }
    }
    return best;
  }

  // ==================== SHADOW DOM UI CONSTRUCTION ====================
  function ensureUI() {
    if (shadowHost && shadowHost.isConnected) return;

    shadowHost = document.createElement('div');
    shadowHost.id = 'lenshold-shadow-host';
    shadowHost.style.cssText = 'position:fixed;inset:0;width:0;height:0;z-index:2147483647;pointer-events:none;';
    shadowRoot = shadowHost.attachShadow({ mode: 'open' });

    const cssLink = document.createElement('link');
    cssLink.rel = 'stylesheet';
    cssLink.href = chrome.runtime.getURL('src/content/overlay.css');
    shadowRoot.appendChild(cssLink);

    const engineOptionsHtml = SEARCH_ENGINES.map(
      (eng) => `<option value="${eng.id}">${eng.name}</option>`
    ).join('');

    const langOptionsHtml = LANGUAGES.map(
      (l) => `<option value="${l.code}">${l.label}</option>`
    ).join('');

    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <!-- Long-press Radial Ring -->
      <div class="lh-hold-ring" id="lhHoldRing">
        <svg viewBox="0 0 60 60">
          <defs>
            <linearGradient id="lhRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#4285f4"/>
              <stop offset="50%" stop-color="#38bdf8"/>
              <stop offset="100%" stop-color="#34d399"/>
            </linearGradient>
          </defs>
          <circle class="lh-hold-ring-bg" cx="30" cy="30" r="24"/>
          <circle class="lh-hold-ring-progress" id="lhHoldArc" cx="30" cy="30" r="24" stroke-dasharray="150.8" stroke-dashoffset="150.8"/>
        </svg>
        <div class="lh-hold-ring-label" id="lhHoldLabel">Đang mở LensHold...</div>
      </div>

      <!-- Floating Home Pill (Android Circle-to-Search style) -->
      <div class="lh-home-pill-wrap pos-bottom-center" id="lhHomePillWrap">
        <button class="lh-home-pill" id="lhHomePill" type="button" title="Giữ hoặc bấm để cắt vùng tìm kiếm & dịch trang đang hiển thị (Alt+Shift+S)">
          <span class="lh-pill-content">
            ${ICONS.lens}
            <span class="lh-pill-text">Tìm & Dịch màn hình</span>
          </span>
        </button>
      </div>

      <!-- Main Fullscreen Overlay -->
      <div class="lh-overlay" id="lhOverlay" role="dialog" aria-modal="true" aria-label="LensHold Tìm kiếm và Dịch màn hình">
        <img class="lh-screenshot" id="lhScreenshot" alt="" />
        <canvas class="lh-mask-canvas" id="lhMaskCanvas"></canvas>
        <div class="lh-glow-frame"></div>

        <!-- AR Screen Translation Layer -->
        <div class="lh-ar-layer" id="lhArLayer"></div>

        <!-- In-Page Text Find Highlights -->
        <div class="lh-find-layer" id="lhFindLayer"></div>

        <!-- Resizable Crop Selection Box -->
        <div class="lh-crop-box" id="lhCropBox">
          <div class="lh-size-badge" id="lhSizeBadge">0 × 0</div>
          <div class="lh-handle" data-dir="nw"></div>
          <div class="lh-handle" data-dir="ne"></div>
          <div class="lh-handle" data-dir="sw"></div>
          <div class="lh-handle" data-dir="se"></div>
          <div class="lh-handle" data-dir="n"></div>
          <div class="lh-handle" data-dir="s"></div>
          <div class="lh-handle" data-dir="w"></div>
          <div class="lh-handle" data-dir="e"></div>
        </div>

        <!-- Quick Floating Action Strip near Selection -->
        <div class="lh-crop-actions" id="lhCropActions">
          <button class="lh-btn lh-btn-sm lh-btn-primary" id="lhQuickSearchBtn" type="button">
            ${ICONS.search}<span>Tìm ảnh</span>
          </button>
          <button class="lh-btn lh-btn-sm lh-btn-translate" id="lhQuickTranslateBtn" type="button">
            ${ICONS.translate}<span>Dịch vùng</span>
          </button>
          <button class="lh-btn lh-btn-sm" id="lhQuickLensTransBtn" type="button" title="Dịch chữ trong ảnh/video bằng Google Lens">
            ${ICONS.lens}<span>Dịch ảnh</span>
          </button>
          <button class="lh-btn lh-btn-sm" id="lhQuickCopyBtn" type="button" title="Sao chép vùng cắt">
            ${ICONS.copy}
          </button>
          <button class="lh-btn lh-btn-sm" id="lhQuickSaveBtn" type="button" title="Lưu ảnh cắt (.png)">
            ${ICONS.download}
          </button>
        </div>

        <!-- Top Status & Video Frame Stepper -->
        <div class="lh-top-bar">
          <div class="lh-chip-bar" id="lhTopHint">
            ${ICONS.lens}
            <span id="lhHintText">Kéo để cắt khung hoặc khoanh tròn bất kỳ vùng nào • Esc để đóng</span>
          </div>
          <div class="lh-video-bar" id="lhVideoBar">
            ${ICONS.video}
            <span class="lh-video-time" id="lhVideoTime">00:00 / 00:00</span>
            <button class="lh-btn lh-btn-sm lh-btn-ghost" id="lhVidBack2" type="button" title="Lùi 2 giây">-2s</button>
            <button class="lh-btn lh-btn-sm lh-btn-ghost" id="lhVidBackStep" type="button" title="Lùi 0.25 giây">-0.25s</button>
            <button class="lh-btn lh-btn-sm lh-btn-ghost" id="lhVidPlayPause" type="button" title="Phát / Tạm dừng video">${ICONS.play}</button>
            <button class="lh-btn lh-btn-sm lh-btn-ghost" id="lhVidFwdStep" type="button" title="Tới 0.25 giây">+0.25s</button>
            <button class="lh-btn lh-btn-sm lh-btn-ghost" id="lhVidFwd2" type="button" title="Tới 2 giây">+2s</button>
            <button class="lh-btn lh-btn-sm lh-btn-primary" id="lhVidRecapture" type="button" title="Chụp lại khung hình hiện tại của video">
              ${ICONS.camera}<span>Chụp lại</span>
            </button>
          </div>
        </div>

        <!-- Translation Drawer (Bảng dịch trang / vùng chọn) -->
        <aside class="lh-translate-drawer" id="lhTranslateDrawer">
          <div class="lh-drawer-header">
            <div class="lh-drawer-title">
              ${ICONS.translate}
              <span>Bảng dịch màn hình</span>
              <span class="lh-lang-pill" id="lhDetectedLang">AUTO</span>
            </div>
            <button class="lh-btn lh-btn-sm lh-btn-ghost lh-btn-icon" id="lhCloseDrawerBtn" type="button" title="Đóng bảng dịch">
              ${ICONS.close}
            </button>
          </div>
          <div class="lh-drawer-controls">
            <select class="lh-select" id="lhTargetLangSelect" title="Ngôn ngữ đích">
              ${langOptionsHtml}
            </select>
            <button class="lh-btn lh-btn-sm" id="lhToggleArBtn" type="button" title="Hiện/ẩn bản dịch phủ trực tiếp trên trang">
              Phủ chữ: Bật
            </button>
            <button class="lh-btn lh-btn-sm lh-btn-ghost" id="lhRetranslateBtn" type="button">
              Dịch lại
            </button>
          </div>
          <div class="lh-drawer-body" id="lhDrawerBody"></div>
          <div class="lh-drawer-footer">
            <button class="lh-btn lh-btn-sm lh-btn-primary" id="lhDrawerLensTransBtn" type="button">
              ${ICONS.lens}<span>Dịch chữ trong ảnh</span>
            </button>
            <button class="lh-btn lh-btn-sm" id="lhDrawerPageTransBtn" type="button">
              ${ICONS.globe}<span>Dịch cả trang</span>
            </button>
            <button class="lh-btn lh-btn-sm" id="lhDrawerCopyAllBtn" type="button">
              ${ICONS.copy}<span>Chép hết</span>
            </button>
          </div>
        </aside>

        <!-- Bottom Circle-to-Search Action Dock -->
        <div class="lh-dock" id="lhDock">
          <div class="lh-dock-search-row">
            ${ICONS.search}
            <input
              type="text"
              class="lh-search-input"
              id="lhSearchInput"
              placeholder="Tìm trên trang này, thêm từ khóa cho ảnh hoặc nhập chữ cần dịch..."
              autocomplete="off"
              spellcheck="false"
            />
            <span class="lh-find-counter" id="lhFindCounter">0/0</span>
            <button class="lh-btn lh-btn-sm lh-btn-ghost" id="lhFindPageBtn" type="button" title="Tìm và tô sáng từ khóa trên trang đang hiển thị">
              Trong trang
            </button>
            <button class="lh-btn lh-btn-sm lh-btn-ghost" id="lhTranslateInputBtn" type="button" title="Dịch nhanh đoạn vừa nhập">
              Dịch chữ
            </button>
            <button class="lh-btn lh-btn-sm lh-btn-primary" id="lhWebSearchBtn" type="button" title="Tìm kiếm Google">
              Tìm
            </button>
          </div>

          <div class="lh-dock-actions-row">
            <div class="lh-btn-group">
              <div class="lh-segmented" role="group" aria-label="Chế độ chọn vùng">
                <button class="lh-btn active" id="lhModeBoxBtn" type="button" title="Kéo cắt khung chữ nhật">
                  ${ICONS.crop}<span>Cắt khung</span>
                </button>
                <button class="lh-btn" id="lhModeCircleBtn" type="button" title="Khoanh tròn tự do như trên điện thoại">
                  ${ICONS.circle}<span>Khoanh tròn</span>
                </button>
              </div>

              <select class="lh-select" id="lhEngineSelect" title="Công cụ tìm kiếm hình ảnh">
                ${engineOptionsHtml}
              </select>

              <button class="lh-btn lh-btn-primary" id="lhMainSearchBtn" type="button">
                ${ICONS.lens}<span>Tìm hình ảnh</span>
              </button>

              <button class="lh-btn lh-btn-translate" id="lhMainTranslateBtn" type="button">
                ${ICONS.translate}<span>Dịch trang</span>
              </button>
            </div>

            <div class="lh-btn-group">
              <button class="lh-btn lh-btn-icon" id="lhOpenModeBtn" type="button" title="Đang mở ở Cửa sổ bên — nhấn để đổi sang Tab mới">
                ${ICONS.windowMode}
              </button>
              <button class="lh-btn lh-btn-icon" id="lhCopyCropBtn" type="button" title="Sao chép vùng ảnh đã cắt">
                ${ICONS.copy}
              </button>
              <button class="lh-btn lh-btn-icon" id="lhSaveCropBtn" type="button" title="Tải xuống ảnh cắt (.png)">
                ${ICONS.download}
              </button>
              <button class="lh-btn lh-btn-danger lh-btn-icon" id="lhCloseOverlayBtn" type="button" title="Đóng (Esc)">
                ${ICONS.close}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="lh-toast" id="lhToast"></div>
    `;

    shadowRoot.appendChild(wrapper);
    (document.documentElement || document.body).appendChild(shadowHost);

    // Cache element references
    const $ = (id) => shadowRoot.getElementById(id);
    ui = {
      holdRing: $('lhHoldRing'),
      holdArc: $('lhHoldArc'),
      holdLabel: $('lhHoldLabel'),
      homePillWrap: $('lhHomePillWrap'),
      homePill: $('lhHomePill'),
      overlay: $('lhOverlay'),
      screenshot: $('lhScreenshot'),
      maskCanvas: $('lhMaskCanvas'),
      arLayer: $('lhArLayer'),
      findLayer: $('lhFindLayer'),
      cropBox: $('lhCropBox'),
      sizeBadge: $('lhSizeBadge'),
      cropActions: $('lhCropActions'),
      quickSearchBtn: $('lhQuickSearchBtn'),
      quickTranslateBtn: $('lhQuickTranslateBtn'),
      quickLensTransBtn: $('lhQuickLensTransBtn'),
      quickCopyBtn: $('lhQuickCopyBtn'),
      quickSaveBtn: $('lhQuickSaveBtn'),
      hintText: $('lhHintText'),
      videoBar: $('lhVideoBar'),
      videoTime: $('lhVideoTime'),
      vidBack2: $('lhVidBack2'),
      vidBackStep: $('lhVidBackStep'),
      vidPlayPause: $('lhVidPlayPause'),
      vidFwdStep: $('lhVidFwdStep'),
      vidFwd2: $('lhVidFwd2'),
      vidRecapture: $('lhVidRecapture'),
      translateDrawer: $('lhTranslateDrawer'),
      detectedLang: $('lhDetectedLang'),
      closeDrawerBtn: $('lhCloseDrawerBtn'),
      targetLangSelect: $('lhTargetLangSelect'),
      toggleArBtn: $('lhToggleArBtn'),
      retranslateBtn: $('lhRetranslateBtn'),
      drawerBody: $('lhDrawerBody'),
      drawerLensTransBtn: $('lhDrawerLensTransBtn'),
      drawerPageTransBtn: $('lhDrawerPageTransBtn'),
      drawerCopyAllBtn: $('lhDrawerCopyAllBtn'),
      searchInput: $('lhSearchInput'),
      findCounter: $('lhFindCounter'),
      findPageBtn: $('lhFindPageBtn'),
      translateInputBtn: $('lhTranslateInputBtn'),
      webSearchBtn: $('lhWebSearchBtn'),
      modeBoxBtn: $('lhModeBoxBtn'),
      modeCircleBtn: $('lhModeCircleBtn'),
      engineSelect: $('lhEngineSelect'),
      mainSearchBtn: $('lhMainSearchBtn'),
      mainTranslateBtn: $('lhMainTranslateBtn'),
      openModeBtn: $('lhOpenModeBtn'),
      copyCropBtn: $('lhCopyCropBtn'),
      saveCropBtn: $('lhSaveCropBtn'),
      closeOverlayBtn: $('lhCloseOverlayBtn'),
      toast: $('lhToast')
    };

    bindOverlayEvents();
    applySettingsToUI();
  }

  function applySettingsToUI() {
    if (!ui.homePillWrap) return;
    currentEngine = settings.defaultEngine;
    targetLang = settings.targetLang;
    openMode = settings.openMode;
    selectMode = settings.defaultSelectMode || 'box';

    ui.engineSelect.value = currentEngine;
    ui.targetLangSelect.value = targetLang;
    updateSelectModeUI();
    updateOpenModeUI();

    ui.homePillWrap.classList.toggle('hidden', !settings.enabled || !settings.showHomePill || isOverlayOpen);
    ui.homePillWrap.classList.remove('pos-bottom-center', 'pos-bottom-right');
    ui.homePillWrap.classList.add(
      settings.homePillPosition === 'bottom-right' ? 'pos-bottom-right' : 'pos-bottom-center'
    );
  }

  function updateSelectModeUI() {
    ui.modeBoxBtn.classList.toggle('active', selectMode === 'box');
    ui.modeCircleBtn.classList.toggle('active', selectMode === 'circle');
    ui.maskCanvas.classList.toggle('mode-circle', selectMode === 'circle');
    ui.hintText.textContent =
      selectMode === 'circle'
        ? 'Khoanh tròn tự do quanh vật thể, ảnh hoặc chữ cần tìm • Esc để đóng'
        : 'Kéo để cắt vùng ảnh/video hoặc điều chỉnh các góc • Esc để đóng';
  }

  function updateOpenModeUI() {
    const isSide = openMode === 'side_window';
    ui.openModeBtn.title = isSide
      ? 'Mở kết quả: Cửa sổ bên (nhấn để đổi sang Tab mới)'
      : 'Mở kết quả: Tab mới (nhấn để đổi sang Cửa sổ bên)';
    ui.openModeBtn.style.borderColor = isSide ? 'rgba(96, 165, 250, 0.55)' : 'transparent';
    ui.openModeBtn.style.background = isSide ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255, 255, 255, 0.06)';
  }

  // ==================== CANVAS MASK & LASSO DRAWING ====================
  function resizeMaskCanvas() {
    const dpr = window.devicePixelRatio || 1;
    ui.maskCanvas.width = Math.round(window.innerWidth * dpr);
    ui.maskCanvas.height = Math.round(window.innerHeight * dpr);
    drawMask();
  }

  function drawMask() {
    const canvas = ui.maskCanvas;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);

    // Dim backdrop
    ctx.fillStyle = selectionRect ? 'rgba(8, 11, 18, 0.56)' : 'rgba(8, 11, 18, 0.30)';
    ctx.fillRect(0, 0, vw, vh);

    // Punch clean transparent hole for active selection
    if (selectionRect && selectionRect.w > 2 && selectionRect.h > 2) {
      ctx.globalCompositeOperation = 'destination-out';
      const r = 10;
      const { x, y, w, h } = selectionRect;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }

    // Draw freehand glowing Circle/Lasso stroke when drawing
    if (lassoPoints.length > 1) {
      const grad = ctx.createLinearGradient(0, 0, vw, vh);
      grad.addColorStop(0, '#4285f4');
      grad.addColorStop(0.35, '#38bdf8');
      grad.addColorStop(0.7, '#34d399');
      grad.addColorStop(1, '#a78bfa');

      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = grad;
      ctx.shadowColor = 'rgba(56, 189, 248, 0.85)';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 4.5;

      ctx.beginPath();
      ctx.moveTo(lassoPoints[0].x, lassoPoints[0].y);
      for (let i = 1; i < lassoPoints.length; i++) {
        const prev = lassoPoints[i - 1];
        const curr = lassoPoints[i];
        const mx = (prev.x + curr.x) / 2;
        const my = (prev.y + curr.y) / 2;
        ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
      }
      ctx.stroke();

      // Inner bright core
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function updateCropBoxUI() {
    drawMask();
    if (!selectionRect || selectionRect.w < 10 || selectionRect.h < 10) {
      ui.cropBox.classList.remove('active');
      ui.cropActions.classList.remove('visible');
      ui.mainTranslateBtn.querySelector('span').textContent = 'Dịch trang';
      return;
    }

    const { x, y, w, h } = selectionRect;
    ui.cropBox.classList.add('active');
    ui.cropBox.style.left = `${x}px`;
    ui.cropBox.style.top = `${y}px`;
    ui.cropBox.style.width = `${w}px`;
    ui.cropBox.style.height = `${h}px`;
    ui.sizeBadge.textContent = `${Math.round(w)} × ${Math.round(h)}`;
    ui.mainTranslateBtn.querySelector('span').textContent = 'Dịch vùng';

    // Position quick action strip cleanly above or below crop without colliding with bottom dock
    ui.cropActions.classList.add('visible');
    const stripRect = ui.cropActions.getBoundingClientRect();
    const stripW = stripRect.width || 310;
    const stripH = stripRect.height || 38;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = x + w / 2 - stripW / 2;
    left = clamp(left, 12, vw - stripW - 12);

    const dockTop = vh - 126;
    let top = y + h + 10;
    if (top + stripH > dockTop) {
      top = y - stripH - 12;
    }
    if (top < 62) {
      top = clamp(y + 10, 62, dockTop - stripH - 8);
    }

    ui.cropActions.style.left = `${Math.round(left)}px`;
    ui.cropActions.style.top = `${Math.round(top)}px`;
  }

  // ==================== CROP IMAGE EXPORT ====================
  function renderCroppedDataUrl(mimeType = 'image/jpeg', quality = 0.92) {
    if (!capturedImage) return null;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scaleX = capturedImage.naturalWidth / vw;
    const scaleY = capturedImage.naturalHeight / vh;

    const r = selectionRect && selectionRect.w >= 12 && selectionRect.h >= 12
      ? selectionRect
      : { x: 0, y: 0, w: vw, h: vh };

    const sx = Math.max(0, Math.round(r.x * scaleX));
    const sy = Math.max(0, Math.round(r.y * scaleY));
    const sw = Math.min(capturedImage.naturalWidth - sx, Math.max(1, Math.round(r.w * scaleX)));
    const sh = Math.min(capturedImage.naturalHeight - sy, Math.max(1, Math.round(r.h * scaleY)));

    const maxDim = mimeType === 'image/png' ? 2400 : 1600;
    const ratio = Math.min(1, maxDim / Math.max(sw, sh));
    const dw = Math.max(1, Math.round(sw * ratio));
    const dh = Math.max(1, Math.round(sh * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = dw;
    canvas.height = dh;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(capturedImage, sx, sy, sw, sh, 0, 0, dw, dh);

    return {
      canvas,
      dataUrl: canvas.toDataURL(mimeType, quality),
      width: dw,
      height: dh
    };
  }

  async function triggerImageSearch(engineOverride) {
    const engine = engineOverride || ui.engineSelect.value || currentEngine;
    const crop = renderCroppedDataUrl('image/jpeg', 0.92);
    if (!crop) {
      showToast('Chưa có ảnh chụp màn hình.');
      return;
    }

    const queryText = ui.searchInput.value.trim();
    showToast('Đang mở công cụ tìm kiếm hình ảnh...');

    try {
      const resp = await chrome.runtime.sendMessage({
        type: 'SEARCH_IMAGE',
        dataUrl: crop.dataUrl,
        engine,
        targetLang: ui.targetLangSelect.value || targetLang,
        openMode,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        queryText
      });

      if (!resp || !resp.ok) {
        showToast(resp && resp.error ? resp.error : 'Không thể gửi ảnh tìm kiếm.');
      }
    } catch (err) {
      showToast('Lỗi kết nối tiện ích: ' + err.message);
    }
  }

  async function copyCroppedImage() {
    const crop = renderCroppedDataUrl('image/png', 1.0);
    if (!crop) return;

    try {
      const blob = await new Promise((resolve) => crop.canvas.toBlob(resolve, 'image/png'));
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      showToast(`Đã sao chép ảnh cắt (${crop.width}×${crop.height})`);
    } catch (_err) {
      showToast('Trình duyệt chặn Clipboard — hãy dùng nút Lưu ảnh.');
    }
  }

  function downloadCroppedImage() {
    const crop = renderCroppedDataUrl('image/png', 1.0);
    if (!crop) return;
    const a = document.createElement('a');
    a.href = crop.dataUrl;
    a.download = `lenshold-${Date.now()}.png`;
    a.click();
    showToast(`Đã lưu ảnh cắt (${crop.width}×${crop.height})`);
  }

  // ==================== TEXT EXTRACTION & TRANSLATION ====================
  function rectIntersects(a, b) {
    return !(
      a.right < b.x ||
      a.left > b.x + b.w ||
      a.bottom < b.y ||
      a.top > b.y + b.h
    );
  }

  function collectVisibleTextBlocks(regionRect) {
    const targetRegion = regionRect && regionRect.w >= 12 && regionRect.h >= 12
      ? regionRect
      : { x: 0, y: 0, w: window.innerWidth, h: window.innerHeight };

    const blockMap = new Map();
    const skipTags = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'TEXTAREA', 'CODE']);

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const txt = node.nodeValue;
        if (!txt || !txt.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (shadowHost && (parent === shadowHost || shadowHost.contains(parent))) {
          return NodeFilter.FILTER_REJECT;
        }
        if (skipTags.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
        const style = window.getComputedStyle(parent);
        if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const blockContainerTags = new Set([
      'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'TD', 'TH',
      'BLOCKQUOTE', 'FIGCAPTION', 'DT', 'DD', 'CAPTION', 'LABEL',
      'BUTTON', 'A', 'ARTICLE', 'SECTION', 'DIV', 'SPAN'
    ]);

    function getGroupContainer(el) {
      let cur = el;
      let depth = 0;
      while (cur && cur !== document.body && depth < 4) {
        const display = window.getComputedStyle(cur).display;
        if (display === 'block' || display === 'list-item' || display === 'flex' || display === 'grid' || blockContainerTags.has(cur.tagName)) {
          if (cur.tagName !== 'SPAN' && cur.tagName !== 'A') {
            return cur;
          }
        }
        cur = cur.parentElement;
        depth++;
      }
      return el;
    }

    let node;
    let scanned = 0;
    while ((node = walker.nextNode()) && scanned < 2500) {
      scanned++;
      const range = document.createRange();
      range.selectNodeContents(node);
      const r = range.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) continue;
      if (!rectIntersects(r, targetRegion)) continue;

      const container = getGroupContainer(node.parentElement);
      const textChunk = node.nodeValue.replace(/\s+/g, ' ').trim();
      if (!textChunk) continue;

      if (!blockMap.has(container)) {
        blockMap.set(container, {
          parts: [textChunk],
          minX: r.left,
          minY: r.top,
          maxX: r.right,
          maxY: r.bottom
        });
      } else {
        const entry = blockMap.get(container);
        entry.parts.push(textChunk);
        entry.minX = Math.min(entry.minX, r.left);
        entry.minY = Math.min(entry.minY, r.top);
        entry.maxX = Math.max(entry.maxX, r.right);
        entry.maxY = Math.max(entry.maxY, r.bottom);
      }
    }

    const blocks = [];
    let idx = 0;
    for (const entry of blockMap.values()) {
      const text = entry.parts.join(' ').replace(/\s+/g, ' ').trim();
      if (text.length < 2) continue;
      blocks.push({
        id: `blk_${idx++}`,
        text: text.slice(0, 800),
        rect: {
          x: clamp(entry.minX, 0, window.innerWidth),
          y: clamp(entry.minY, 0, window.innerHeight),
          w: clamp(entry.maxX - entry.minX, 24, window.innerWidth),
          h: clamp(entry.maxY - entry.minY, 18, window.innerHeight)
        }
      });
    }

    // Sort top-to-bottom, left-to-right
    blocks.sort((a, b) => (Math.abs(a.rect.y - b.rect.y) > 14 ? a.rect.y - b.rect.y : a.rect.x - b.rect.x));
    return blocks.slice(0, 32);
  }

  function renderArOverlays(results) {
    ui.arLayer.innerHTML = '';
    if (!arOverlayEnabled || !results || results.length === 0) {
      ui.arLayer.classList.remove('visible');
      return;
    }

    for (const item of results) {
      if (!item.rect || !item.translated) continue;
      const box = document.createElement('div');
      box.className = 'lh-ar-box';
      box.style.left = `${Math.round(item.rect.x)}px`;
      box.style.top = `${Math.round(item.rect.y)}px`;
      box.style.maxWidth = `${Math.max(120, Math.min(520, Math.round(item.rect.w + 36)))}px`;
      box.textContent = item.translated;
      box.title = `Gốc: ${item.original}\nNhấn để sao chép bản dịch`;
      box.addEventListener('click', (e) => {
        e.stopPropagation();
        navigator.clipboard.writeText(item.translated).then(() => {
          showToast('Đã sao chép đoạn dịch');
        }).catch(() => {});
      });
      ui.arLayer.appendChild(box);
    }

    ui.arLayer.classList.add('visible');
  }

  function renderTranslationDrawerLoading() {
    ui.translateDrawer.classList.add('open');
    ui.mainTranslateBtn.classList.add('active');
    ui.drawerBody.textContent = '';
    const box = document.createElement('div');
    box.className = 'lh-empty-state';
    const p = document.createElement('p');
    const langLabel = ui.targetLangSelect.selectedOptions[0]?.textContent || targetLang;
    p.appendChild(document.createTextNode('Đang quét văn bản và dịch sang '));
    const strong = document.createElement('strong');
    strong.textContent = langLabel;
    p.appendChild(strong);
    p.appendChild(document.createTextNode('...'));
    box.appendChild(p);
    ui.drawerBody.appendChild(box);
  }

  function renderTranslationResults(results, detectedLang, isCustomInput = false) {
    ui.detectedLang.textContent = (detectedLang || 'auto').toUpperCase();
    ui.drawerBody.innerHTML = '';

    if (!results || results.length === 0) {
      ui.arLayer.classList.remove('visible');
      ui.drawerBody.innerHTML = `
        <div class="lh-empty-state">
          <p><strong>Không phát hiện văn bản DOM trong vùng đã chọn.</strong></p>
          <p>Nếu chữ nằm bên trong hình ảnh, truyện tranh hoặc phụ đề gắn cứng trên video, hãy dùng <strong>Dịch chữ trong ảnh (Google Lens)</strong> ngay bên dưới.</p>
          <button class="lh-btn lh-btn-primary" id="lhInlineLensBtn" type="button">
            ${ICONS.lens}<span>Dịch chữ trong ảnh/video bằng Google Lens</span>
          </button>
        </div>
      `;
      const btn = ui.drawerBody.querySelector('#lhInlineLensBtn');
      if (btn) {
        btn.addEventListener('click', () => triggerImageSearch('google_lens_translate'));
      }
      return;
    }

    if (!isCustomInput) {
      renderArOverlays(results);
    }

    for (const item of results) {
      const card = document.createElement('div');
      card.className = 'lh-trans-card';

      const main = document.createElement('div');
      main.className = 'lh-trans-main';
      main.textContent = item.translated;

      const orig = document.createElement('div');
      orig.className = 'lh-trans-orig';
      orig.textContent = item.original;

      const footer = document.createElement('div');
      footer.className = 'lh-trans-card-footer';

      const copyBtn = document.createElement('button');
      copyBtn.className = 'lh-btn lh-btn-sm lh-btn-ghost';
      copyBtn.type = 'button';
      copyBtn.textContent = 'Sao chép';
      copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(item.translated).then(() => {
          showToast('Đã sao chép bản dịch');
        }).catch(() => {});
      });

      footer.appendChild(copyBtn);
      card.appendChild(main);
      if (item.original !== item.translated) {
        card.appendChild(orig);
      }
      card.appendChild(footer);
      ui.drawerBody.appendChild(card);
    }
  }

  async function runTranslate(customText = null) {
    targetLang = ui.targetLangSelect.value || settings.targetLang;
    renderTranslationDrawerLoading();

    let blocks = [];
    if (customText && customText.trim()) {
      blocks = [{ id: 'custom_0', text: customText.trim(), rect: null }];
    } else {
      blocks = collectVisibleTextBlocks(selectionRect);
    }

    if (blocks.length === 0) {
      lastTranslations = [];
      renderTranslationResults([], 'auto', Boolean(customText));
      return;
    }

    try {
      const resp = await chrome.runtime.sendMessage({
        type: 'TRANSLATE_BATCH',
        items: blocks.map((b) => ({ id: b.id, text: b.text })),
        targetLang
      });

      if (!resp || !resp.ok) {
        ui.drawerBody.textContent = '';
        const box = document.createElement('div');
        box.className = 'lh-empty-state';
        const p = document.createElement('p');
        const reason = resp && resp.error ? String(resp.error) : 'lỗi mạng';
        p.textContent = `Không thể dịch tự động (${reason}). Bạn có thể thử dịch qua Google Lens hoặc Dịch cả trang.`;
        box.appendChild(p);
        ui.drawerBody.appendChild(box);
        return;
      }

      const rectById = new Map(blocks.map((b) => [b.id, b.rect]));
      lastTranslations = resp.results.map((r) => ({
        id: r.id,
        original: r.original,
        translated: r.translated,
        detectedLang: r.detectedLang,
        rect: rectById.get(r.id) || null
      }));

      renderTranslationResults(lastTranslations, resp.detectedLang, Boolean(customText));
    } catch (err) {
      ui.drawerBody.textContent = '';
      const box = document.createElement('div');
      box.className = 'lh-empty-state';
      const p = document.createElement('p');
      p.textContent = `Lỗi dịch: ${err && err.message ? String(err.message) : 'không xác định'}`;
      box.appendChild(p);
      ui.drawerBody.appendChild(box);
    }
  }

  // ==================== IN-PAGE TEXT FINDER ====================
  function runFindInPage() {
    const query = ui.searchInput.value.trim().toLowerCase();
    ui.findLayer.innerHTML = '';
    findMatches = [];
    currentFindIndex = -1;

    if (!query) {
      ui.findCounter.classList.remove('visible');
      showToast('Nhập từ khóa để tìm trên trang đang hiển thị');
      return;
    }

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode()) && findMatches.length < 150) {
      const parent = node.parentElement;
      if (!parent || (shadowHost && shadowHost.contains(parent))) continue;
      const text = node.nodeValue || '';
      const lower = text.toLowerCase();
      let idx = lower.indexOf(query);
      while (idx !== -1 && findMatches.length < 150) {
        const range = document.createRange();
        range.setStart(node, idx);
        range.setEnd(node, idx + query.length);
        const rects = range.getClientRects();
        for (const r of rects) {
          if (r.width > 1 && r.height > 1 && r.bottom >= 0 && r.top <= window.innerHeight) {
            findMatches.push({ x: r.left, y: r.top, w: r.width, h: r.height });
          }
        }
        idx = lower.indexOf(query, idx + query.length);
      }
    }

    if (findMatches.length === 0) {
      ui.findCounter.textContent = '0 kết quả';
      ui.findCounter.classList.add('visible');
      showToast(`Không thấy "${query}" trên màn hình hiện tại`);
      return;
    }

    currentFindIndex = (currentFindIndex + 1) % findMatches.length;
    findMatches.forEach((m, i) => {
      const mark = document.createElement('div');
      mark.className = 'lh-find-mark' + (i === currentFindIndex ? ' current' : '');
      mark.style.left = `${m.x - 2}px`;
      mark.style.top = `${m.y - 2}px`;
      mark.style.width = `${m.w + 4}px`;
      mark.style.height = `${m.h + 4}px`;
      ui.findLayer.appendChild(mark);
    });

    ui.findCounter.textContent = `${findMatches.length} khớp`;
    ui.findCounter.classList.add('visible');
  }

  // ==================== VIDEO FRAME STEPPER ====================
  function updateVideoBarUI() {
    if (!activeVideo) {
      ui.videoBar.classList.remove('visible');
      return;
    }
    ui.videoBar.classList.add('visible');
    ui.videoTime.textContent = `${formatSeconds(activeVideo.currentTime)} / ${formatSeconds(activeVideo.duration)}`;
    ui.vidPlayPause.innerHTML = activeVideo.paused ? ICONS.play : ICONS.pause;
  }

  async function seekAndRecaptureVideo(deltaSec) {
    if (!activeVideo) return;
    const prevRect = selectionRect ? Object.assign({}, selectionRect) : null;

    if (deltaSec !== 0) {
      const maxT = Number.isFinite(activeVideo.duration) ? activeVideo.duration : activeVideo.currentTime + 10;
      activeVideo.currentTime = clamp(activeVideo.currentTime + deltaSec, 0, maxT);
    }

    ui.overlay.style.visibility = 'hidden';
    await new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      };
      activeVideo.addEventListener('seeked', finish, { once: true });
      setTimeout(finish, 320);
    });

    const resp = await chrome.runtime.sendMessage({ type: 'CAPTURE_TAB' });
    ui.overlay.style.visibility = 'visible';

    if (resp && resp.ok && resp.dataUrl) {
      await loadScreenshotIntoOverlay(resp.dataUrl);
      if (prevRect) {
        selectionRect = prevRect;
        updateCropBoxUI();
      }
      updateVideoBarUI();
      showToast(`Đã chụp khung video tại ${formatSeconds(activeVideo.currentTime)}`);
    }
  }

  // ==================== OPEN & CLOSE OVERLAY ====================
  function loadScreenshotIntoOverlay(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        capturedDataUrl = dataUrl;
        capturedImage = img;
        ui.screenshot.src = dataUrl;
        resolve();
      };
      img.onerror = reject;
      img.src = dataUrl;
    });
  }

  async function openOverlay(options = {}) {
    ensureUI();
    if (isOverlayOpen) {
      if (options.mode === 'translate') {
        runTranslate();
      }
      return;
    }

    cancelHold();

    // Hide our own UI cleanly before screenshot
    ui.homePillWrap.classList.add('hidden');
    ui.holdRing.classList.remove('visible');

    // Track video if triggered on one, or detect main visible video
    activeVideo = options.videoElement || findLargestVisibleVideo();
    videoWasPlaying = false;
    if (activeVideo && settings.autoPauseVideo && !activeVideo.paused) {
      videoWasPlaying = true;
      try {
        activeVideo.pause();
      } catch (_e) {}
    }

    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    let captureResp;
    try {
      captureResp = await chrome.runtime.sendMessage({ type: 'CAPTURE_TAB' });
    } catch (err) {
      applySettingsToUI();
      showToast('Không thể chụp màn hình: ' + err.message);
      return;
    }

    if (!captureResp || !captureResp.ok || !captureResp.dataUrl) {
      applySettingsToUI();
      showToast(captureResp && captureResp.error ? captureResp.error : 'Không thể chụp màn hình tab này.');
      return;
    }

    try {
      await loadScreenshotIntoOverlay(captureResp.dataUrl);
    } catch (_err) {
      applySettingsToUI();
      showToast('Không thể đọc dữ liệu ảnh chụp.');
      return;
    }

    isOverlayOpen = true;
    previousBodyOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    // Reset state
    lassoPoints = [];
    findMatches = [];
    ui.findLayer.innerHTML = '';
    ui.arLayer.innerHTML = '';
    ui.arLayer.classList.remove('visible');
    ui.findCounter.classList.remove('visible');
    ui.searchInput.value = '';
    ui.translateDrawer.classList.remove('open');
    ui.mainTranslateBtn.classList.remove('active');

    selectMode = options.selectMode || settings.defaultSelectMode || 'box';
    updateSelectModeUI();
    updateOpenModeUI();
    updateVideoBarUI();

    selectionRect = options.initialRect && options.initialRect.w >= 16 && options.initialRect.h >= 16
      ? options.initialRect
      : null;

    ui.overlay.classList.add('open');
    resizeMaskCanvas();
    updateCropBoxUI();

    if (options.mode === 'translate') {
      runTranslate();
    }
  }

  function closeOverlay() {
    if (!isOverlayOpen) return;
    isOverlayOpen = false;
    ui.overlay.classList.remove('open');
    ui.translateDrawer.classList.remove('open');
    ui.arLayer.classList.remove('visible');
    ui.cropBox.classList.remove('active');
    ui.cropActions.classList.remove('visible');
    document.documentElement.style.overflow = previousBodyOverflow;

    if (activeVideo && videoWasPlaying) {
      try {
        activeVideo.play();
      } catch (_e) {}
    }

    activeVideo = null;
    videoWasPlaying = false;
    capturedDataUrl = null;
    capturedImage = null;
    selectionRect = null;
    dragState = null;
    lassoPoints = [];
    applySettingsToUI();
  }

  // ==================== OVERLAY INTERACTION EVENTS ====================
  function bindOverlayEvents() {
    // 1. Floating Home Pill (supports both long-press like mobile Home & quick click!)
    let pillHoldTimer = null;
    let pillHoldTriggered = false;

    ui.homePill.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      pillHoldTriggered = false;
      ui.homePill.classList.add('holding');
      pillHoldTimer = setTimeout(() => {
        pillHoldTriggered = true;
        ui.homePill.classList.remove('holding');
        openOverlay({ mode: 'search', selectMode: 'circle' });
      }, 280);
    });

    const clearPillHold = () => {
      clearTimeout(pillHoldTimer);
      ui.homePill.classList.remove('holding');
    };

    ui.homePill.addEventListener('pointerup', clearPillHold);
    ui.homePill.addEventListener('pointerleave', clearPillHold);
    ui.homePill.addEventListener('pointercancel', clearPillHold);
    ui.homePill.addEventListener('click', (e) => {
      e.stopPropagation();
      if (pillHoldTriggered) {
        pillHoldTriggered = false;
        return;
      }
      openOverlay({ mode: 'search' });
    });

    // 2. Drawing Box or Freehand Circle on Mask Canvas
    ui.maskCanvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      ui.maskCanvas.setPointerCapture(e.pointerId);

      const x = e.clientX;
      const y = e.clientY;

      if (selectMode === 'circle') {
        selectionRect = null;
        updateCropBoxUI();
        lassoPoints = [{ x, y }];
        dragState = { type: 'lasso', pointerId: e.pointerId };
      } else {
        selectionRect = { x, y, w: 0, h: 0 };
        dragState = { type: 'draw', startX: x, startY: y, pointerId: e.pointerId };
        ui.cropBox.classList.add('dragging');
      }
    });

    ui.maskCanvas.addEventListener('pointermove', (e) => {
      if (!dragState) return;
      const x = clamp(e.clientX, 0, window.innerWidth);
      const y = clamp(e.clientY, 0, window.innerHeight);

      if (dragState.type === 'lasso') {
        const last = lassoPoints[lassoPoints.length - 1];
        if (!last || Math.hypot(x - last.x, y - last.y) >= 3) {
          lassoPoints.push({ x, y });
          drawMask();
        }
      } else if (dragState.type === 'draw') {
        const rx = Math.min(dragState.startX, x);
        const ry = Math.min(dragState.startY, y);
        const rw = Math.abs(x - dragState.startX);
        const rh = Math.abs(y - dragState.startY);
        selectionRect = { x: rx, y: ry, w: rw, h: rh };
        updateCropBoxUI();
      }
    });

    const finishMaskDrag = () => {
      if (!dragState) return;
      if (dragState.type === 'lasso') {
        if (lassoPoints.length >= 4) {
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
          for (const pt of lassoPoints) {
            if (pt.x < minX) minX = pt.x;
            if (pt.y < minY) minY = pt.y;
            if (pt.x > maxX) maxX = pt.x;
            if (pt.y > maxY) maxY = pt.y;
          }
          const pad = 6;
          const x = clamp(minX - pad, 0, window.innerWidth);
          const y = clamp(minY - pad, 0, window.innerHeight);
          const w = clamp(maxX + pad - x, 0, window.innerWidth - x);
          const h = clamp(maxY + pad - y, 0, window.innerHeight - y);
          if (w >= 18 && h >= 18) {
            selectionRect = { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
          }
        }
        lassoPoints = [];
        updateCropBoxUI();
      } else if (dragState.type === 'draw') {
        ui.cropBox.classList.remove('dragging');
        if (!selectionRect || selectionRect.w < 14 || selectionRect.h < 14) {
          selectionRect = null;
        }
        updateCropBoxUI();
      }
      dragState = null;
    };

    ui.maskCanvas.addEventListener('pointerup', finishMaskDrag);
    ui.maskCanvas.addEventListener('pointercancel', finishMaskDrag);

    // 3. Moving & Resizing Crop Box
    ui.cropBox.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();

      const handle = e.target.closest('.lh-handle');
      const dir = handle ? handle.dataset.dir : 'move';
      ui.cropBox.setPointerCapture(e.pointerId);
      ui.cropBox.classList.add('dragging');
      dragState = {
        type: dir === 'move' ? 'move' : 'resize',
        dir,
        startX: e.clientX,
        startY: e.clientY,
        orig: Object.assign({}, selectionRect)
      };
    });

    ui.cropBox.addEventListener('pointermove', (e) => {
      if (!dragState || (dragState.type !== 'move' && dragState.type !== 'resize')) return;
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const minSize = 24;
      const o = dragState.orig;

      if (dragState.type === 'move') {
        selectionRect = {
          x: Math.round(clamp(o.x + dx, 0, vw - o.w)),
          y: Math.round(clamp(o.y + dy, 0, vh - o.h)),
          w: o.w,
          h: o.h
        };
      } else {
        let left = o.x;
        let top = o.y;
        let right = o.x + o.w;
        let bottom = o.y + o.h;
        const d = dragState.dir;

        if (d.includes('w')) left = clamp(o.x + dx, 0, right - minSize);
        if (d.includes('e')) right = clamp(o.x + o.w + dx, left + minSize, vw);
        if (d.includes('n')) top = clamp(o.y + dy, 0, bottom - minSize);
        if (d.includes('s')) bottom = clamp(o.y + o.h + dy, top + minSize, vh);

        selectionRect = {
          x: Math.round(left),
          y: Math.round(top),
          w: Math.round(right - left),
          h: Math.round(bottom - top)
        };
      }
      updateCropBoxUI();
    });

    const finishCropAdjust = () => {
      if (!dragState) return;
      ui.cropBox.classList.remove('dragging');
      dragState = null;
    };

    ui.cropBox.addEventListener('pointerup', finishCropAdjust);
    ui.cropBox.addEventListener('pointercancel', finishCropAdjust);

    // Double-click inside crop box launches search immediately
    ui.cropBox.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      triggerImageSearch();
    });

    // 4. Quick Crop Strip Actions
    ui.quickSearchBtn.addEventListener('click', () => triggerImageSearch());
    ui.quickTranslateBtn.addEventListener('click', () => runTranslate());
    ui.quickLensTransBtn.addEventListener('click', () => triggerImageSearch('google_lens_translate'));
    ui.quickCopyBtn.addEventListener('click', copyCroppedImage);
    ui.quickSaveBtn.addEventListener('click', downloadCroppedImage);

    // 5. Video Stepper Controls
    ui.vidBack2.addEventListener('click', () => seekAndRecaptureVideo(-2));
    ui.vidBackStep.addEventListener('click', () => seekAndRecaptureVideo(-0.25));
    ui.vidFwdStep.addEventListener('click', () => seekAndRecaptureVideo(0.25));
    ui.vidFwd2.addEventListener('click', () => seekAndRecaptureVideo(2));
    ui.vidPlayPause.addEventListener('click', () => {
      if (!activeVideo) return;
      if (activeVideo.paused) {
        activeVideo.play().catch(() => {});
      } else {
        activeVideo.pause();
      }
      setTimeout(updateVideoBarUI, 60);
    });
    ui.vidRecapture.addEventListener('click', () => seekAndRecaptureVideo(0));

    // 6. Bottom Dock Actions
    ui.modeBoxBtn.addEventListener('click', () => {
      selectMode = 'box';
      updateSelectModeUI();
      saveSettings({ defaultSelectMode: 'box' });
    });

    ui.modeCircleBtn.addEventListener('click', () => {
      selectMode = 'circle';
      updateSelectModeUI();
      saveSettings({ defaultSelectMode: 'circle' });
    });

    ui.engineSelect.addEventListener('change', () => {
      currentEngine = ui.engineSelect.value;
      saveSettings({ defaultEngine: currentEngine });
    });

    ui.mainSearchBtn.addEventListener('click', () => triggerImageSearch());
    ui.mainTranslateBtn.addEventListener('click', () => {
      if (ui.translateDrawer.classList.contains('open')) {
        ui.translateDrawer.classList.remove('open');
        ui.arLayer.classList.remove('visible');
        ui.mainTranslateBtn.classList.remove('active');
      } else {
        runTranslate();
      }
    });

    ui.openModeBtn.addEventListener('click', () => {
      openMode = openMode === 'side_window' ? 'new_tab' : 'side_window';
      updateOpenModeUI();
      saveSettings({ openMode });
      showToast(openMode === 'side_window' ? 'Mở kết quả ở Cửa sổ bên' : 'Mở kết quả ở Tab mới');
    });

    ui.copyCropBtn.addEventListener('click', copyCroppedImage);
    ui.saveCropBtn.addEventListener('click', downloadCroppedImage);
    ui.closeOverlayBtn.addEventListener('click', closeOverlay);

    // 7. Search Input Row
    ui.findPageBtn.addEventListener('click', runFindInPage);
    ui.translateInputBtn.addEventListener('click', () => {
      const text = ui.searchInput.value.trim();
      if (!text) {
        runTranslate();
      } else {
        runTranslate(text);
      }
    });

    const handleWebSearch = () => {
      const q = ui.searchInput.value.trim();
      if (!q && selectionRect) {
        triggerImageSearch();
        return;
      }
      if (!q) {
        triggerImageSearch();
        return;
      }
      const url = `https://www.google.com/search?q=${encodeURIComponent(q)}`;
      chrome.runtime.sendMessage({ type: 'OPEN_URL', url, openMode });
    };

    ui.webSearchBtn.addEventListener('click', handleWebSearch);
    ui.searchInput.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        e.preventDefault();
        handleWebSearch();
      } else if (e.key === 'Escape') {
        closeOverlay();
      }
    });

    // 8. Translation Drawer Controls
    ui.closeDrawerBtn.addEventListener('click', () => {
      ui.translateDrawer.classList.remove('open');
      ui.arLayer.classList.remove('visible');
      ui.mainTranslateBtn.classList.remove('active');
    });

    ui.targetLangSelect.addEventListener('change', () => {
      targetLang = ui.targetLangSelect.value;
      saveSettings({ targetLang });
      runTranslate();
    });

    ui.toggleArBtn.addEventListener('click', () => {
      arOverlayEnabled = !arOverlayEnabled;
      ui.toggleArBtn.textContent = arOverlayEnabled ? 'Phủ chữ: Bật' : 'Phủ chữ: Tắt';
      renderArOverlays(lastTranslations);
    });

    ui.retranslateBtn.addEventListener('click', () => runTranslate());
    ui.drawerLensTransBtn.addEventListener('click', () => triggerImageSearch('google_lens_translate'));
    ui.drawerPageTransBtn.addEventListener('click', () => {
      const lang = ui.targetLangSelect.value || 'vi';
      const url = `https://translate.google.com/translate?sl=auto&tl=${encodeURIComponent(lang)}&u=${encodeURIComponent(window.location.href)}`;
      chrome.runtime.sendMessage({ type: 'OPEN_URL', url, openMode: 'new_tab' });
    });
    ui.drawerCopyAllBtn.addEventListener('click', () => {
      if (!lastTranslations.length) {
        showToast('Chưa có nội dung dịch để sao chép');
        return;
      }
      const combined = lastTranslations.map((t) => t.translated).join('\n\n');
      navigator.clipboard.writeText(combined).then(() => {
        showToast('Đã sao chép toàn bộ bản dịch');
      }).catch(() => {});
    });
  }

  // ==================== LONG-PRESS DETECTOR (ĐÈ CHUỘT) ====================
  function cancelHold() {
    if (!holdState) return;
    clearTimeout(holdState.showTimer);
    cancelAnimationFrame(holdState.rafId);
    holdState = null;
    if (ui.holdRing) {
      ui.holdRing.classList.remove('visible');
    }
  }

  function startHoldTracking(e, media) {
    cancelHold();
    ensureUI();

    const duration = settings.holdDurationMs || 450;
    const showDelay = Math.min(130, Math.round(duration * 0.3));
    const startX = e.clientX;
    const startY = e.clientY;
    const startTime = performance.now();
    const circumference = 2 * Math.PI * 24;

    ui.holdRing.style.left = `${startX}px`;
    ui.holdRing.style.top = `${startY}px`;
    ui.holdArc.style.strokeDasharray = String(circumference);
    ui.holdArc.style.strokeDashoffset = String(circumference);
    ui.holdLabel.textContent = media
      ? (media.kind === 'video' ? 'Tìm khung hình video...' : 'Tìm hình ảnh...')
      : 'Mở tìm kiếm & dịch trang...';

    const state = {
      startX,
      startY,
      startTime,
      duration,
      media,
      triggerButton: e.button,
      showTimer: null,
      rafId: 0
    };
    holdState = state;

    state.showTimer = setTimeout(() => {
      if (holdState !== state) return;
      ui.holdRing.classList.add('visible');

      const tick = (now) => {
        if (holdState !== state) return;
        const elapsed = now - state.startTime;
        const progress = clamp((elapsed - showDelay) / Math.max(80, state.duration - showDelay), 0, 1);
        ui.holdArc.style.strokeDashoffset = String(circumference * (1 - progress));

        if (elapsed >= state.duration) {
          cancelHold();
          suppressNextClick = true;
          if (state.triggerButton === 2) {
            suppressNextContextMenu = true;
          }
          setTimeout(() => {
            suppressNextClick = false;
            suppressNextContextMenu = false;
          }, 500);

          openOverlay({
            mode: 'search',
            initialRect: state.media ? state.media.rect : null,
            videoElement: state.media && state.media.kind === 'video' ? state.media.element : null
          });
          return;
        }
        state.rafId = requestAnimationFrame(tick);
      };

      state.rafId = requestAnimationFrame(tick);
    }, showDelay);
  }

  function matchesTriggerButton(e) {
    if (settings.triggerButton === 'right') {
      return e.button === 2;
    }
    if (settings.triggerButton === 'alt-left') {
      return e.button === 0 && e.altKey;
    }
    // Default 'left': left mouse button without modifier keys
    return e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
  }

  document.addEventListener('pointerdown', (e) => {
    if (!settings.enabled || isOverlayOpen) return;
    if (!e.isPrimary) return;
    if (shadowHost && (e.target === shadowHost || shadowHost.contains(e.target))) return;
    if (!matchesTriggerButton(e)) return;
    if (isEditableTarget(e.target)) return;

    const media = findMediaAtPoint(e.clientX, e.clientY);
    if (!media && settings.holdScope !== 'anywhere') return;

    startHoldTracking(e, media);
  }, true);

  document.addEventListener('pointermove', (e) => {
    if (!holdState) return;
    const dist = Math.hypot(e.clientX - holdState.startX, e.clientY - holdState.startY);
    if (dist > 8) {
      cancelHold();
    }
  }, true);

  document.addEventListener('pointerup', () => cancelHold(), true);
  document.addEventListener('pointercancel', () => cancelHold(), true);
  document.addEventListener('dragstart', () => cancelHold(), true);
  document.addEventListener('wheel', () => cancelHold(), { capture: true, passive: true });

  document.addEventListener('click', (e) => {
    if (suppressNextClick) {
      suppressNextClick = false;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    }
  }, true);

  document.addEventListener('contextmenu', (e) => {
    if (suppressNextContextMenu) {
      suppressNextContextMenu = false;
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  // Global keyboard shortcuts while overlay is active
  window.addEventListener('keydown', (e) => {
    if (!isOverlayOpen) {
      if (holdState) cancelHold();
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      closeOverlay();
    }
  }, true);

  window.addEventListener('resize', () => {
    if (isOverlayOpen) {
      resizeMaskCanvas();
      updateCropBoxUI();
    }
  });

  // ==================== MESSAGES FROM BACKGROUND / POPUP ====================
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || !msg.type) return false;
    if (msg.type === 'OPEN_OVERLAY') {
      openOverlay({ mode: msg.mode || 'search' });
      sendResponse({ ok: true });
      return false;
    }
    return false;
  });

  // ==================== BOOT ====================
  async function init() {
    settings = await getSettings();
    ensureUI();
    applySettingsToUI();

    onSettingsChanged((nextSettings) => {
      settings = nextSettings;
      applySettingsToUI();
    });
  }

  init();
})();
