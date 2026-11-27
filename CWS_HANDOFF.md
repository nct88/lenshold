# LensHold — Handoff & Tiến độ phát hành Chrome Web Store

> Tài liệu bàn giao đầy đủ để mở trực tiếp thư mục `/home/nct89/Desktop/Projects/Google-Search-Image` và tiếp tục các bước đưa tiện ích lên **GitHub Pages** + **Chrome Web Store** mà không bị mất ngữ cảnh.

---

## 1. Thông tin tiện ích (hiện trạng đã chốt)

| Trường | Giá trị đã xác minh |
|---|---|
| **Tên tiện ích (`manifest.json`)** | `LensHold — Hold to Search & Translate` (`37/75` ký tự — đã đổi khỏi `"Circle to Search"` để tránh rủi ro trademark Google) |
| **Phiên bản** | `1.0.0` (Manifest V3) |
| **Mô tả ngắn (`manifest.json`)** | `Đè chuột vào ảnh/video để cắt vùng, khoanh tròn tìm kiếm hình ảnh và dịch nhanh văn bản trực tiếp trên trang đang xem.` (`118/132` ký tự) |
| **Quyền (`permissions`)** | `activeTab`, `storage`, `contextMenus`, `scripting` *(đã gỡ quyền thừa `tabs` để bỏ cảnh báo "Read your browsing history")* |
| **Quyền host (`host_permissions`)** | `<all_urls>` |
| **Phím tắt (`commands`)** | `Alt+Shift+S` (Cắt vùng & Tìm), `Alt+Shift+T` (Dịch màn hình) |
| **Gói upload CWS sẵn có** | `dist/lenshold-v1.0.0-cws.zip` (`47,352 bytes`, đúng 15 file runtime) |

---

## 2. Các hạng mục ĐÃ XỬ LÝ & XÁC MINH

### A. Vá tuân thủ chính sách Chrome Web Store & UI
1. **`manifest.json`**:
   - Rút gọn `description` từ `137` xuống `118` ký tự (đạt giới hạn `<= 132` của CWS).
   - Đổi tên thương hiệu an toàn (`Hold to Search & Translate`).
   - Xóa quyền không sử dụng `"tabs"` (đã kiểm tra toàn bộ `src/background/service-worker.js` không đọc `tab.url`/`tab.title`).
2. **`src/content/content.js`** (dòng ~941–963):
   - Thay toàn bộ nội suy chuỗi lỗi vào `innerHTML` bằng `document.createElement` + `textContent` để pass bộ quét bảo mật tĩnh của CWS.
   - Đã chạy `node --check` trên tất cả 6 file JS trong `src/` — không lỗi cú pháp.
3. **`src/popup/popup.css`** (dòng ~21–48):
   - Chuyển `@media (prefers-color-scheme: dark)` về đen thuần `#000000` & xám trung tính `#121212`/`#1C1C1C`, nút/switch active `#F0F0F0` chữ `#111111` (không dùng nền xanh dương trên nền tối).

### B. Hồ sơ, GitHub Pages & Chính sách quyền riêng tư
- **`PRIVACY.md`**: Chính sách quyền riêng tư song ngữ Việt / Anh.
- **`docs/index.html`** + **`docs/assets/*`** + **`docs/.nojekyll`**: Trang giới thiệu sản phẩm hoàn chỉnh cho **GitHub Pages** (song ngữ VI/EN, Dark/Light trung tính, thư viện 4 ảnh giao diện, bảng phím tắt, mục hỗ trợ).
- **`docs/privacy.html`**: Trang HTML tĩnh độc lập cho trường bắt buộc *Privacy Policy URL* của CWS (có liên kết ngược về trang chủ và repo).
- **`docs/CHROME_WEB_STORE.md`**: Bộ nội dung copy-paste đầy đủ + quy trình đăng tải lần đầu và cập nhật phiên bản mới trên Chrome Web Store Developer Dashboard.
- **`scripts/publish-github.sh`**: Script 1 lệnh tự tạo repo công khai, đẩy nhánh `main`, tự đồng bộ URL theo username GitHub thật và bật GitHub Pages (`main` → `/docs`).

### C. Script đóng gói & Bộ ảnh đồ họa CWS
- **`scripts/package-cws.sh`**: Đóng gói tự động bằng Python `zipfile` (chỉ lấy 15 file runtime: `manifest.json`, `icons/*`, `src/**/*`), tự assert `manifest_version == 3`, độ dài `name`/`description`, không chứa `"tabs"`.
- **`scripts/generate-store-assets.py`**: Script tái tạo toàn bộ 7 ảnh CWS bằng Chrome Headless + Pillow (đảm bảo đúng kích thước & kênh màu 24-bit RGB không alpha).
- **`store-assets/`** (đã kiểm tra kích thước, mode màu & soi trực quan từng ảnh):
  - `store-icon-128.png` — `128×128` RGBA (`96×96` artwork + `16px` lề an toàn).
  - `screenshot-1-circle-search.png` — `1280×800` 24-bit RGB.
  - `screenshot-2-screen-translate.png` — `1280×800` 24-bit RGB.
  - `screenshot-3-video-frame.png` — `1280×800` 24-bit RGB.
  - `screenshot-4-popup-settings.png` — `1280×800` 24-bit RGB.
  - `promo-small-440x280.png` — `440×280` 24-bit RGB.
  - `promo-marquee-1400x560.png` — `1400×560` 24-bit RGB.

---

## 3. Các bước chạy ngay để Live GitHub Pages & Nộp Chrome Web Store

1. **Đăng nhập GitHub & đẩy kho + bật GitHub Pages (repo cục bộ đã `git init` & commit sạch trên nhánh `main`)**:
   ```bash
   gh auth login
   bash scripts/publish-github.sh lenshold
   ```
   Sau khi chạy xong (30–90s), xác minh URL công khai:
   - Homepage: `https://nct88.github.io/lenshold/`
   - Privacy Policy: `https://nct88.github.io/lenshold/privacy.html`
2. **Nộp lên Chrome Web Store Developer Dashboard** (`https://chrome.google.com/webstore/devconsole`):
   - Upload `dist/lenshold-v1.0.0-cws.zip`.
   - Copy toàn bộ nội dung từ `docs/CHROME_WEB_STORE.md` (Store Listing + Privacy Practices + link `privacy.html`).
   - Upload 7 ảnh trong `store-assets/`.
   - Bấm **Submit for Review**.
3. **Khi cần cập nhật phiên bản sau này**:
   - Tăng `"version"` trong `manifest.json` → chạy `bash scripts/package-cws.sh` → vào Dashboard → **Package** → **Upload new package** → **Submit for Review**.

---

## 4. Lệnh kiểm tra nhanh (<60s)

```bash
cd /home/nct89/Desktop/Projects/Google-Search-Image

# 1. Kiểm tra cú pháp toàn bộ JS
node --check src/content/content.js src/background/service-worker.js src/popup/popup.js src/upload/upload.js src/shared/constants.js src/shared/storage.js

# 2. Build & validate lại gói upload CWS
bash scripts/package-cws.sh

# 3. (Khi cần vẽ lại bộ ảnh store-assets/)
python3 scripts/generate-store-assets.py
```

### Test trực tiếp trên Chrome
Mở `chrome://extensions` → bật **Developer mode** → **Load unpacked** chọn thư mục `/home/nct89/Desktop/Projects/Google-Search-Image` → mở `test/test-page.html` kiểm tra đè chuột, `Alt+Shift+S`, `Alt+Shift+T`, và popup Dark Mode.
