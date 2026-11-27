# Hồ sơ đăng tải Chrome Web Store — LensHold v1.0.0

Tài liệu này chứa toàn bộ nội dung chuẩn hóa để copy–paste trực tiếp vào **Chrome Web Store Developer Dashboard** (`https://chrome.google.com/webstore/devconsole`).

---

## 1. Gói tải lên (Package)
- **File `.zip` sẵn sàng upload**: `dist/lenshold-v1.0.0-cws.zip`
- **Tạo lại gói bất kỳ lúc nào**: `bash scripts/package-cws.sh`
- **Đã tối ưu chuẩn duyệt CWS MV3**:
  - `manifest_version`: `3`
  - `description`: **118 ký tự** (đạt chuẩn bắt buộc `≤ 132 ký tự`).
  - Đã gỡ quyền `"tabs"` không cần thiết (loại bỏ cảnh báo *"Read your browsing history"*), chỉ giữ tối thiểu: `activeTab`, `storage`, `contextMenus`, `scripting` + `host_permissions: ["<all_urls>"]`.
  - Đã khử `innerHTML` có nội suy biến lỗi trong `src/content/content.js` → thay bằng `textContent`.
  - Không chứa `test/`, `docs/`, `store-assets/`, `README.md` hay mã thực thi từ xa.

---

## 2. Tab "Store Listing" (Trang hiển thị cửa hàng)

### Thông tin cơ bản
- **Language (Ngôn ngữ chính)**: `Vietnamese (Tiếng Việt)` *(khuyên thêm bản dịch `English` ngay bên dưới để tăng tiếp cận toàn cầu)*
- **Title / Name (≤ 75 ký tự)**:
  - VI/EN: `LensHold — Hold to Search & Translate` *(37 ký tự — tránh dùng trademark "Circle to Search" trong tiêu đề để không bị từ chối bản quyền tên)*
- **Summary (≤ 132 ký tự)**:
  - **Tiếng Việt (118 ký tự)**:
    `Đè chuột vào ảnh/video để cắt vùng, khoanh tròn tìm kiếm hình ảnh và dịch nhanh văn bản trực tiếp trên trang đang xem.`
  - **English (125 ký tự)**:
    `Long-press any image or video to box-crop or circle-select for instant visual search and live on-screen page translation.`
- **Category (Danh mục)**: `Productivity` (hoặc `Search Tools` / `Workflow & Planning`)

### Detailed Description — Tiếng Việt (Copy–paste)
```text
LensHold mang trải nghiệm đè chuột tìm hình ảnh, cắt khung hình video và dịch nhanh trực tiếp trên màn hình lên trình duyệt máy tính — nhanh gọn, mượt mà, không cần chụp ảnh màn hình thủ công.

TÍNH NĂNG NỔI BẬT

1. Đè chuột (Long-Press) vào bất kỳ ảnh hoặc video nào
- Giữ chuột trái (~450ms, tùy chỉnh được 250–950ms) trên ảnh, video, canvas hoặc ảnh nền CSS — hoạt động tốt cả trên YouTube, TikTok, Instagram và các trang có lớp phủ.
- Tự động đóng băng khung hình, nhận diện sẵn vùng ảnh/video để bạn tinh chỉnh tức thì.

2. Cắt khung chính xác & Khoanh tròn tự do
- Cắt khung (Box): Kéo 4 góc, 4 cạnh hoặc di chuyển khung để lấy đúng chi tiết cần tìm.
- Khoanh tròn tự do (Lasso): Vẽ vòng quanh bất kỳ vật thể, sản phẩm, chữ viết nào trên màn hình.

3. Điều khiển từng khung hình Video
- Tự động tạm dừng video khi đè chuột.
- Hỗ trợ tua khung hình nhanh -2s, -0.25s, +0.25s, +2s và chụp lại ngay trong giao diện cắt.

4. Dịch trực tiếp trên trang đang xem
- Quét và dịch toàn bộ văn bản trong vùng chọn hoặc màn hình hiện tại, kèm lớp phủ bản dịch trực tiếp lên trang (AR overlay).
- Hỗ trợ dịch chữ trong ảnh/video bằng Google Lens và nút dịch nhanh cả trang web.
- Thanh tìm kiếm nhanh từ khóa trên trang và tra cứu tức thì.

5. Đa công cụ tìm kiếm hình ảnh & Cửa sổ bên tiện lợi
- Hỗ trợ: Google Lens, Google Lens Dịch ảnh, Bing Visual Search, Yandex Images, SauceNAO, TinEye.
- Tùy chọn mở kết quả dạng Cửa sổ bên (Side Window) để đối chiếu song song hoặc Tab mới.

PHÍM TẮT & KÍCH HOẠT
- Đè chuột vào ảnh/video (tùy chỉnh Chuột trái / Alt + Chuột trái / Chuột phải).
- Alt + Shift + S: Mở nhanh chế độ cắt vùng & tìm kiếm.
- Alt + Shift + T: Mở nhanh bảng dịch màn hình.
- Menu chuột phải hoặc thanh Home nổi nhỏ gọn ở mép dưới màn hình.

QUYỀN RIÊNG TƯ
- Không máy chủ trung gian, không thu thập lịch sử duyệt web, không quảng cáo, không theo dõi.
- Ảnh cắt tạm chỉ lưu ngắn hạn trong RAM (chrome.storage.session) và tự xóa ngay sau khi gửi trực tiếp tới công cụ tìm kiếm bạn chọn.
```

### Detailed Description — English (Optional Second Locale)
```text
LensHold brings long-press visual search, video frame cropping, and live on-screen translation directly to desktop Chrome — no manual screenshots or tab juggling.

KEY FEATURES

1. Long-Press on Any Image or Video
- Press and hold (~450ms, customizable 250–950ms) on images, videos, canvas elements, or CSS backgrounds — even behind transparent player overlays on YouTube and social media.
- Automatically freezes the frame and pre-selects the media region for instant refinement.

2. Box Crop & Freehand Circle Selection
- Box Mode: Drag corners, edges, or reposition the frame for pixel-accurate crops.
- Circle / Lasso Mode: Draw freely around any object, product, or snippet on screen.

3. Built-in Video Frame Controls
- Auto-pauses the video on hold and lets you step frames (-2s, -0.25s, +0.25s, +2s) and re-capture right inside the crop overlay.

4. Live On-Screen Page & Region Translation
- Extract and translate visible text in the selected region or viewport with an optional in-place overlay.
- One-click image text translation via Google Lens or full-page translation.

5. Multi-Engine Visual Search & Side Window
- Supports Google Lens, Google Lens Translate, Bing Visual Search, Yandex Images, SauceNAO, and TinEye.
- Open results in a side companion window alongside your page or in a new tab.

PRIVACY FIRST
- Zero developer servers, zero analytics, zero tracking.
- Cropped images live ephemerally in RAM (chrome.storage.session), are deleted immediately after handoff, and are sent directly from your browser to your chosen search engine.
```

---

## 3. Tài nguyên đồ họa (Graphic Assets — thư mục `store-assets/`)

Toàn bộ ảnh đã xuất đúng kích thước quy định của Chrome Web Store (24-bit RGB không kênh alpha cho screenshots & promo tiles):

| Mục trên CWS Dashboard | Tệp sẵn sàng upload | Kích thước | Định dạng |
|---|---|---|---|
| **Store Icon** | `store-assets/store-icon-128.png` | `128 × 128 px` | PNG (RGBA) |
| **Screenshot 1** | `store-assets/screenshot-1-circle-search.png` | `1280 × 800 px` | PNG (24-bit RGB) |
| **Screenshot 2** | `store-assets/screenshot-2-screen-translate.png` | `1280 × 800 px` | PNG (24-bit RGB) |
| **Screenshot 3** | `store-assets/screenshot-3-video-frame.png` | `1280 × 800 px` | PNG (24-bit RGB) |
| **Screenshot 4** | `store-assets/screenshot-4-popup-settings.png` | `1280 × 800 px` | PNG (24-bit RGB) |
| **Small Promo Tile** | `store-assets/promo-small-440x280.png` | `440 × 280 px` | PNG (24-bit RGB) |
| **Marquee Promo Tile** | `store-assets/promo-marquee-1400x560.png` | `1400 × 560 px` | PNG (24-bit RGB) |

---

## 4. Tab "Privacy Practices" (Quyền riêng tư — QUAN TRỌNG ĐỂ ĐẬU DUYỆT)

### Single Purpose Description (Mô tả mục đích duy nhất)
```text
LensHold lets users long-press or select any visual region on the active webpage to crop images/video frames for reverse visual search or translate visible on-screen text directly in the browser.
```

### Permission Justifications (Giải trình từng quyền)

- **`activeTab`**:
  ```text
  Used to capture the currently visible viewport (chrome.tabs.captureVisibleTab) and open the crop/translation overlay on the active tab when invoked via the toolbar popup, keyboard shortcut, or context menu.
  ```

- **`storage`**:
  ```text
  Used with chrome.storage.sync to persist user preferences (hold trigger button, hold duration, preferred visual search engine, target translation language, and side-window mode) and chrome.storage.session to pass a cropped image briefly in memory to the extension's upload helper page before immediately deleting it.
  ```

- **`contextMenus`**:
  ```text
  Used to register two right-click menu entries ("Crop & Search Image/Video" and "Translate Current Screen") so users can invoke LensHold on any page, image, video, or text selection.
  ```

- **`scripting`**:
  ```text
  Used solely as a fallback to inject the local bundled content script into tabs that were already open prior to extension installation when the user clicks the toolbar button, context menu, or shortcut.
  ```

- **`host_permissions` (`<all_urls>`)**:
  ```text
  Required so users can long-press images/videos on any website to freeze and capture the visible tab (chrome.tabs.captureVisibleTab from a content-script gesture) and so the background service worker can call https://translate.googleapis.com when the user explicitly triggers on-screen text translation. No browsing data is collected or transmitted to any developer server.
  ```

### Remote Code Declaration
- **Are you using remote code?**: Chọn **`No, I am not using remote code`**
- Toàn bộ JS/CSS đều đóng gói cục bộ trong gói extension (`src/*`), không tải script từ CDN hay `eval()`.

### Data Usage Disclosures (Khai báo dữ liệu)
- **Tick chọn**:
  - `[x] Website content` *(chỉ xử lý nội dung ảnh/văn bản trên màn hình do người dùng chủ động khoanh chọn để gửi trực tiếp tới công cụ tìm kiếm hình ảnh hoặc dịch thuật người dùng chọn — không thu thập hay lưu trên máy chủ nhà phát triển)*
  - *(Tất cả các mục khác: Personally identifiable info, Health, Financial, Authentication, Personal communications, Location, Web history, User activity → **KHÔNG tick**)*
- **Certifications (3 ô cam kết Limited Use)**: Tick đủ cả **3 ô**:
  - `[x] I do not sell or transfer user data to third parties, outside of the approved use cases`
  - `[x] I do not use or transfer user data for purposes that are unrelated to my item's single purpose`
  - `[x] I do not use or transfer user data to determine creditworthiness or for lending purposes`

### Privacy Policy URL & Website URLs (GitHub Pages)
- **Homepage URL**: `https://nct88.github.io/lenshold/` (`docs/index.html`)
- **Privacy Policy URL**: `https://nct88.github.io/lenshold/privacy.html` (`docs/privacy.html`)
- **Support URL**: `https://github.com/nct88/lenshold/issues`
- *(Nếu bạn đổi tên tài khoản hoặc tên repo GitHub khác `nct88/lenshold`, chạy `bash scripts/publish-github.sh <ten-repo>` để script tự đồng bộ toàn bộ URL trước khi push.)*

---

## 5. Hướng dẫn từng bước đưa lên & cập nhật Chrome Web Store

### Bước A — Xuất bản GitHub Pages (lấy URL HTTPS công khai bắt buộc)
1. Đăng nhập GitHub CLI một lần trên máy:
   ```bash
   gh auth login
   ```
2. Chạy script đẩy mã nguồn & bật GitHub Pages tự động (`main` → `/docs`):
   ```bash
   bash scripts/publish-github.sh lenshold
   ```
3. Đợi ~30–90 giây và kiểm tra trang chính sách hoạt động (HTTP 200):
   ```bash
   curl -I https://nct88.github.io/lenshold/privacy.html
   ```

### Bước B — Đăng tải lần đầu (First Publish) lên Chrome Web Store
1. Truy cập **Chrome Web Store Developer Dashboard**: `https://chrome.google.com/webstore/devconsole`
2. Nếu là tài khoản mới: vào tab **Account**, đóng phí đăng ký developer một lần ($5), nhập email liên hệ và bấm xác minh email.
3. Nhấn **+ New Item** → chọn file `dist/lenshold-v1.0.0-cws.zip` → tải lên.
4. **Tab Store Listing**:
   - Điền **Title**, **Summary**, **Detailed Description** (copy nguyên văn từ mục **2** phía trên), chọn **Category**: `Productivity`, **Language**: `Vietnamese` (có thể bấm **Add language** thêm `English`).
   - Upload đủ 7 ảnh trong thư mục `store-assets/` theo bảng mục **3**.
   - Điền **Homepage URL**: `https://nct88.github.io/lenshold/` và **Support URL**: `https://github.com/nct88/lenshold/issues`.
5. **Tab Privacy**:
   - Dán **Single Purpose Description**, giải trình từng quyền (`activeTab`, `storage`, `contextMenus`, `scripting`, `<all_urls>`) từ mục **4**.
   - **Remote Code**: chọn `No, I am not using remote code`.
   - **Data Usage**: chỉ tick `Website content` + tick đủ **3 ô Limited Use Certifications**.
   - **Privacy Policy URL**: dán `https://nct88.github.io/lenshold/privacy.html`.
6. **Tab Distribution**:
   - Chọn **Visibility**: `Public` (hoặc `Unlisted` nếu chỉ muốn gửi link riêng), chọn **Regions**: `All regions`.
7. Nhấn **Save Draft** → kiểm tra mục **Why can't I submit?** (phải trống) → nhấn **Submit for Review** (thời gian Google duyệt thường 1–3 ngày làm việc).

### Bước C — Quy trình cập nhật phiên bản mới (Updating an Existing Item)
Mỗi khi bạn sửa code, nâng cấp tính năng hoặc vá lỗi cho tiện ích đã đăng:
1. Tăng trường `"version"` trong `manifest.json` (ví dụ `1.0.0` → `1.0.1` cho bản vá nhỏ, hoặc `1.1.0` cho tính năng mới; CWS **bắt buộc** số phiên bản mới lớn hơn bản hiện tại).
2. Chạy đóng gói & kiểm tra tự động:
   ```bash
   bash scripts/package-cws.sh
   ```
   Script sẽ tạo file mới tại `dist/lenshold-v1.0.1-cws.zip` và tự kiểm tra chuẩn MV3.
3. (Tùy chọn) Commit & push thay đổi lên GitHub (`git add -A && git commit -m "release: v1.0.1" && git push`) để đồng bộ GitHub Pages.
4. Vào **Chrome Web Store Developer Dashboard** → bấm chọn tiện ích **LensHold** → vào tab **Package** → nhấn **Upload new package** → chọn `dist/lenshold-v1.0.1-cws.zip`.
5. Nếu phiên bản mới có thêm/bớt quyền trong `manifest.json`, vào lại tab **Privacy** cập nhật phần giải trình quyền tương ứng.
6. Vào tab **Store Listing** (nếu cần cập nhật mô tả/screenshot mới) → nhấn **Save Draft** → nhấn **Submit for Review** (có thể bật **Partial Rollout** như 25% → 100% nếu muốn phát hành dần).

> **Lưu ý về biểu tượng (Icon):** Nếu đội duyệt CWS yêu cầu đổi icon tránh bảng màu 4 góc tương tự Google Lens, hãy đổi 4 file `icons/icon*.png` sang biểu tượng đơn sắc (đen/trắng trung tính), chạy `python3 scripts/generate-store-assets.py && bash scripts/package-cws.sh` rồi upload gói mới.
