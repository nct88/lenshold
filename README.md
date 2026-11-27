# LensHold — Hold to Search & Translate (Chrome Extension MV3)

Tiện ích Chrome mang trải nghiệm **đè chuột tìm hình ảnh/video**, **cắt khung / khoanh tròn tự do** và **dịch nhanh trực tiếp trên trang đang xem** lên trình duyệt máy tính — chạy 100% cục bộ, không máy chủ trung gian.

- **Trang giới thiệu (GitHub Pages)**: https://nct89.github.io/lenshold/
- **Chính sách Quyền riêng tư**: https://nct89.github.io/lenshold/privacy.html
- **Hồ sơ & Hướng dẫn Chrome Web Store**: [docs/CHROME_WEB_STORE.md](docs/CHROME_WEB_STORE.md)

## Tính năng chính
- **Đè chuột (Long-Press) vào ảnh hoặc video**: Giữ chuột trái (`~450ms`, tùy chỉnh `250–950ms`) trên bất kỳ `<img>`, `<video>`, `<canvas>`, `<svg>` hay ảnh nền CSS nào (kể cả khi bị phủ lớp trong suốt trên YouTube/TikTok/Instagram) để tự đóng băng khung hình và mở công cụ cắt.
- **Cắt khung 8 điểm & Khoanh tròn tự do**:
  - **Cắt khung (Box)**: Kéo 4 góc / 4 cạnh hoặc di chuyển khung để cắt chính xác từng chi tiết.
  - **Khoanh tròn (Lasso)**: Vẽ vòng tròn tự do quanh bất kỳ vật thể, sản phẩm hay đoạn chữ nào trên màn hình.
- **Điều khiển khung hình Video**: Tự tạm dừng video khi đè chuột, hỗ trợ bước khung hình `-2s`, `-0.25s`, `+0.25s`, `+2s` và **Chụp lại** ngay trong giao diện cắt.
- **Thanh Home nổi & Bảng Dịch / Tìm kiếm trên trang đang hiển thị**:
  - Thanh Home nhỏ gọn ở mép dưới màn hình (hoặc phím tắt `Alt+Shift+S` / `Alt+Shift+T`).
  - **Bảng dịch trực tiếp**: Quét và dịch chữ trên vùng chọn hoặc toàn màn hình + phủ chữ dịch trực tiếp lên trang (AR overlay) + nút **Dịch chữ trong ảnh/video bằng Google Lens** và **Dịch cả trang web**.
  - **Thanh tìm kiếm nhanh**: Tìm và tô sáng từ khóa ngay trên trang đang mở, dịch nhanh đoạn nhập hoặc tìm Google.
- **6 công cụ tìm kiếm hình ảnh**: Google Lens, Google Lens Dịch ảnh, Bing Visual Search, Yandex Images, SauceNAO, TinEye — mở ở **Cửa sổ bên** hoặc **Tab mới**.

## Cài đặt thử (Load Unpacked)
1. Mở Chrome và truy cập `chrome://extensions/`
2. Bật **Developer mode** (Chế độ dành cho nhà phát triển) ở góc trên phải.
3. Nhấn **Load unpacked** và chọn thư mục gốc của kho này.
4. Mở `test/test-page.html` (hoặc chạy `python3 -m http.server 8765` rồi mở `http://localhost:8765/test/test-page.html`) để kiểm thử đầy đủ ảnh, video và dịch màn hình.

## Đóng gói & Xuất bản Chrome Web Store
```bash
# Đóng gói bản .zip chuẩn MV3 vào dist/lenshold-v<version>-cws.zip
bash scripts/package-cws.sh

# Đẩy mã nguồn lên GitHub và bật GitHub Pages (main /docs)
bash scripts/publish-github.sh lenshold
```
Xem quy trình chi tiết từng bước tại [docs/CHROME_WEB_STORE.md](docs/CHROME_WEB_STORE.md).
