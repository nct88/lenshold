'use strict';

(function () {
  const statusTitle = document.getElementById('statusTitle');
  const statusSub = document.getElementById('statusSub');
  const previewBox = document.getElementById('previewBox');
  const previewImg = document.getElementById('previewImg');
  const fallbackActions = document.getElementById('fallbackActions');
  const retryBtn = document.getElementById('retryBtn');
  const downloadBtn = document.getElementById('downloadBtn');
  const formHost = document.getElementById('upload-form-host');
  const spinnerWrap = document.getElementById('spinnerWrap');

  const ENGINE_LABELS = {
    google_lens: 'Google Lens',
    google_lens_translate: 'Google Lens (Dịch hình ảnh)',
    bing_visual: 'Bing Visual Search',
    yandex: 'Yandex Images',
    saucenao: 'SauceNAO',
    tineye: 'TinEye'
  };

  function dataUrlToBlob(dataUrl) {
    const [header, base64] = dataUrl.split(',');
    const mimeMatch = header.match(/data:([^;]+);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { blob: new Blob([bytes], { type: mime }), mime, base64 };
  }

  function buildAndSubmitForm(job) {
    formHost.innerHTML = '';
    const { blob, mime, base64 } = dataUrlToBlob(job.dataUrl);
    const ext = mime.includes('png') ? 'png' : 'jpg';
    const file = new File([blob], `lenshold_crop.${ext}`, { type: mime });

    const form = document.createElement('form');
    form.method = 'POST';
    form.enctype = 'multipart/form-data';

    const addHidden = (name, value) => {
      const inp = document.createElement('input');
      inp.type = 'hidden';
      inp.name = name;
      inp.value = value;
      form.appendChild(inp);
    };

    const addFileInput = (fieldName) => {
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.name = fieldName;
      const dt = new DataTransfer();
      dt.items.add(file);
      inp.files = dt.files;
      form.appendChild(inp);
    };

    const ts = Date.now();
    const vw = job.viewportWidth || 1280;
    const vh = job.viewportHeight || 800;
    const lang = job.targetLang || 'vi';

    switch (job.engine) {
      case 'google_lens_translate': {
        const params = new URLSearchParams({
          hl: lang,
          re: 'df',
          st: String(ts),
          vpw: String(vw),
          vph: String(vh),
          ep: 'subb',
          lns_mode: 'tr'
        });
        form.action = `https://lens.google.com/v3/upload?${params.toString()}`;
        addFileInput('encoded_image');
        break;
      }

      case 'bing_visual': {
        form.action = 'https://www.bing.com/images/search?view=detailv2&iss=sbiupload&FORM=SBIHMP';
        addHidden('imageBin', base64);
        addHidden('cbir', 'sbi');
        break;
      }

      case 'yandex': {
        form.action = 'https://yandex.com/images/search?rpt=imageview';
        addFileInput('upfile');
        break;
      }

      case 'saucenao': {
        form.action = 'https://saucenao.com/search.php';
        addFileInput('file');
        break;
      }

      case 'tineye': {
        form.action = 'https://tineye.com/search';
        addFileInput('image');
        break;
      }

      case 'google_lens':
      default: {
        const params = new URLSearchParams({
          hl: lang,
          re: 'df',
          st: String(ts),
          vpw: String(vw),
          vph: String(vh),
          ep: 'subb'
        });
        if (job.queryText && job.queryText.trim()) {
          params.set('q', job.queryText.trim());
        }
        form.action = `https://lens.google.com/v3/upload?${params.toString()}`;
        addFileInput('encoded_image');
        break;
      }
    }

    formHost.appendChild(form);
    form.submit();
  }

  async function init() {
    const params = new URLSearchParams(window.location.search);
    const jobId = params.get('id');

    if (!jobId) {
      spinnerWrap.style.display = 'none';
      statusTitle.textContent = 'Không tìm thấy dữ liệu hình ảnh';
      statusSub.textContent = 'Vui lòng đóng cửa sổ này và chọn lại vùng trên trang.';
      return;
    }

    const storageArea = chrome.storage.session || chrome.storage.local;
    const stored = await storageArea.get([jobId]);
    const job = stored[jobId];

    if (!job || !job.dataUrl) {
      spinnerWrap.style.display = 'none';
      statusTitle.textContent = 'Phiên tìm kiếm đã hết hạn';
      statusSub.textContent = 'Dữ liệu ảnh tạm đã được dọn dẹp. Hãy thực hiện cắt vùng lại.';
      return;
    }

    // Remove temporary payload from RAM right after reading
    storageArea.remove([jobId]).catch(() => {});

    const engineName = ENGINE_LABELS[job.engine] || 'Google Lens';
    statusTitle.textContent = `Đang gửi ảnh lên ${engineName}...`;
    statusSub.textContent = 'Đang tải trực tiếp từ trình duyệt của bạn, không qua máy chủ trung gian.';

    previewImg.src = job.dataUrl;
    previewBox.style.display = 'block';

    retryBtn.addEventListener('click', () => buildAndSubmitForm(job));
    downloadBtn.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = job.dataUrl;
      a.download = `lenshold-${Date.now()}.jpg`;
      a.click();
    });

    // Show manual controls only if redirect takes > 3.5s
    setTimeout(() => {
      fallbackActions.style.display = 'flex';
    }, 3500);

    // Submit immediately on next frame so preview paints cleanly
    requestAnimationFrame(() => {
      try {
        buildAndSubmitForm(job);
      } catch (err) {
        spinnerWrap.style.display = 'none';
        statusTitle.textContent = 'Không thể tự động gửi ảnh';
        statusSub.textContent = err.message || 'Vui lòng nhấn Thử gửi lại hoặc tải ảnh cắt.';
        fallbackActions.style.display = 'flex';
      }
    });
  }

  init();
})();
