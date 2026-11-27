(function (root) {
  'use strict';

  const DEFAULT_SETTINGS = {
    enabled: true,
    holdDurationMs: 450,
    triggerButton: 'left', // 'left' | 'right' | 'alt-left'
    holdScope: 'media', // 'media' (img/video/canvas) | 'anywhere' (also blank area)
    showHomePill: true,
    homePillPosition: 'bottom-center', // 'bottom-center' | 'bottom-right'
    defaultEngine: 'google_lens',
    defaultSelectMode: 'box', // 'box' | 'circle'
    openMode: 'side_window', // 'side_window' | 'new_tab'
    targetLang: 'vi',
    autoPauseVideo: true
  };

  const SEARCH_ENGINES = [
    {
      id: 'google_lens',
      name: 'Google Lens',
      shortName: 'Lens',
      description: 'Tìm hình ảnh, vật thể, sản phẩm & văn bản'
    },
    {
      id: 'google_lens_translate',
      name: 'Google Lens Dịch',
      shortName: 'Lens Dịch',
      description: 'Dịch trực tiếp chữ bên trong ảnh & khung video'
    },
    {
      id: 'bing_visual',
      name: 'Bing Visual Search',
      shortName: 'Bing',
      description: 'Tìm kiếm hình ảnh tương tự qua Microsoft Bing'
    },
    {
      id: 'yandex',
      name: 'Yandex Images',
      shortName: 'Yandex',
      description: 'Tìm nguồn ảnh, nhân vật & khung cảnh cực mạnh'
    },
    {
      id: 'saucenao',
      name: 'SauceNAO',
      shortName: 'SauceNAO',
      description: 'Tìm nguồn anime, minh họa, khung hình video'
    },
    {
      id: 'tineye',
      name: 'TinEye',
      shortName: 'TinEye',
      description: 'Truy vết ảnh gốc và lịch sử xuất hiện'
    }
  ];

  const LANGUAGES = [
    { code: 'vi', label: 'Tiếng Việt' },
    { code: 'en', label: 'English' },
    { code: 'ja', label: '日本語' },
    { code: 'ko', label: '한국어' },
    { code: 'zh-CN', label: '中文 (Giản thể)' },
    { code: 'zh-TW', label: '中文 (Phồn thể)' },
    { code: 'fr', label: 'Français' },
    { code: 'de', label: 'Deutsch' },
    { code: 'es', label: 'Español' },
    { code: 'th', label: 'ภาษาไทย' },
    { code: 'ru', label: 'Русский' }
  ];

  root.LENS_HOLD_CONSTANTS = {
    DEFAULT_SETTINGS,
    SEARCH_ENGINES,
    LANGUAGES,
    STORAGE_KEY: 'lensHoldSettings'
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
