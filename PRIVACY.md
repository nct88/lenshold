# Chính sách Quyền riêng tư — LensHold (Hold to Search & Translate)

**Cập nhật lần cuối:** 27/11/2026

LensHold ("tiện ích") được thiết kế theo nguyên tắc **không thu thập dữ liệu người dùng** và **không có máy chủ trung gian**. Toàn bộ quá trình chụp vùng màn hình, cắt ảnh và đọc nội dung cần dịch diễn ra cục bộ ngay trên trình duyệt của bạn và chỉ kích hoạt khi bạn chủ động thao tác (đè chuột, nhấn phím tắt, chọn menu chuột phải hoặc bấm nút trong popup).

---

## 1. Dữ liệu được xử lý cục bộ và tạm thời
- **Cài đặt tiện ích (`chrome.storage.sync`)**: Các tùy chọn giao diện (nút đè chuột, thời gian đè, công cụ tìm kiếm mặc định, ngôn ngữ dịch đích, chế độ mở cửa sổ bên/tab mới, trạng thái thanh Home nổi) được đồng bộ qua bộ nhớ trình duyệt Chrome của chính bạn.
- **Vùng ảnh cắt tạm (`chrome.storage.session`)**: Khi bạn chọn cắt một vùng ảnh/video để tìm kiếm, ảnh cắt tạm được lưu trong bộ nhớ RAM phiên (`chrome.storage.session`) chỉ trong khoảnh khắc chuyển sang trang `upload.html` và **tự động xóa ngay lập tức** ngay sau khi đọc.

## 2. Dữ liệu gửi trực tiếp tới dịch vụ bên thứ ba (chỉ khi bạn yêu cầu)
Tiện ích **không gửi bất kỳ dữ liệu nào về máy chủ của nhà phát triển**. Khi bạn chủ động kích hoạt một hành động, trình duyệt gửi trực tiếp nội dung bạn chọn tới dịch vụ tương ứng:
- **Tìm kiếm hình ảnh / dịch ảnh**: Vùng ảnh cắt được trình duyệt gửi trực tiếp qua biểu mẫu POST tới công cụ bạn chọn (**Google Lens**, **Bing Visual Search**, **Yandex Images**, **SauceNAO**, hoặc **TinEye**).
- **Dịch văn bản trên trang**: Các đoạn văn bản hiển thị trong vùng bạn chọn (hoặc văn bản bạn tự gõ) được gửi trực tiếp tới `https://translate.googleapis.com` để nhận bản dịch.

Việc xử lý dữ liệu tại các dịch vụ trên tuân theo chính sách quyền riêng tư của từng nhà cung cấp tương ứng.

## 3. Dữ liệu chúng tôi KHÔNG thu thập
- Không thu thập lịch sử duyệt web, URL trang đã truy cập, cookie, mật khẩu hay thông tin định danh cá nhân (PII).
- Không chạy bất kỳ mã phân tích (analytics), theo dõi quảng cáo (tracking pixel) hay tải mã JavaScript từ xa.
- Không bán, cho thuê hoặc chia sẻ dữ liệu người dùng cho bên thứ ba.

## 4. Liên hệ
Nếu có câu hỏi về quyền riêng tư hoặc yêu cầu hỗ trợ, vui lòng liên hệ qua trang hỗ trợ trên Chrome Web Store hoặc kho mã nguồn của nhà phát triển.

---

# Privacy Policy — LensHold (Hold to Search & Translate)

**Last updated:** November 27, 2026

LensHold ("the extension") is built with a **zero-collection, no-backend-server** architecture. All screen capture, region cropping, and visible text extraction happen locally in your browser and run strictly on explicit user action (long-press, keyboard shortcut, context menu, or popup button).

## 1. Local & Ephemeral Data
- **User Preferences (`chrome.storage.sync`)**: Stores only your extension settings (trigger button, hold duration, default visual search engine, target translation language, window mode, floating pill visibility).
- **Temporary Cropped Image (`chrome.storage.session`)**: When initiating a visual search, the cropped region is placed briefly in in-memory session storage to hand off to the extension's upload page and is **deleted immediately** after reading.

## 2. Direct Third-Party Requests (User-Initiated Only)
LensHold operates **no developer backend server**. Only when you trigger a search or translation does your browser send the selected content directly to the service you choose:
- **Visual Search / Image Translation**: Directly submitted via standard browser POST to your chosen engine (**Google Lens**, **Bing Visual Search**, **Yandex Images**, **SauceNAO**, or **TinEye**).
- **On-Screen Text Translation**: Selected visible text snippets are sent directly to `https://translate.googleapis.com` to fetch translations.

## 3. Data We Do NOT Collect
- No browsing history, visited URLs, cookies, credentials, or personally identifiable information (PII).
- No analytics, telemetry, ads, or remotely hosted executable code.
- No sale, transfer, or monetization of user data.

## 4. Chrome Web Store Limited Use Compliance
The use of information received from Chrome APIs adheres to the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/privacy/), including the Limited Use requirements.
