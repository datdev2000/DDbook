# Danh Sách Các Trang Cần Thiết Cho Website DDbook

---

## I. Phân Hệ Người Dùng (Giao Diện Frontend - Next.js)

Đây là các trang công khai dành cho độc giả và thính giả tương tác. [cite_start]Hệ thống màu sắc (Nâu gỗ 60%, Xanh lá 10%) sẽ hiển thị xuyên suốt ở các phân hệ này[cite: 248].

### 1. Nhóm Trang Chủ & Khám Phá (Discovery)
* [cite_start]**Trang Chủ (Home Page):** * *Nội dung:* Nơi hiển thị các biểu ngữ (Banner) truyện hot, danh sách "Truyện mới cập nhật", "Truyện Audio nghe nhiều nhất", "Truyện đã hoàn thành (Full)"[cite: 221].
    * [cite_start]*Gợi ý UI/UX:* Thiết kế dạng lưới (Grid Card) bo góc nhẹ, có các bộ lọc nhanh (Tab) để người dùng đổi danh sách truyện mà không cần tải lại trang[cite: 262].
* **Trang Thể Loại / Danh Mục (Category/Genre Page):** * *Nội dung:* Hiển thị danh sách truyện lọc theo từng thể loại cụ thể (Tiên hiệp, Kiếm hiệp, Ngôn tình, Trinh thám...) hoặc lọc theo thuộc tính (Truyện dịch, Truyện sác tác, Chỉ có Audio).
* **Trang Bảng Xếp Hạng (Ranking Page):** * *Nội dung:* Vinh danh các bộ truyện dựa trên lượt đọc/nghe theo Ngày, Tuần, Tháng hoặc Truyện được yêu thích nhất.
* **Trang Tìm Kiếm Toàn Sàn (Search Page):**
    * *Nội dung:* Thanh tìm kiếm thông minh (tốt nhất là có chức năng gợi ý từ khóa tự động - Auto-suggestion khi đang gõ). Hiển thị kết quả tìm kiếm kèm bộ lọc nâng cao (Tác giả, Số lượng chương, Trạng thái).

### 2. Nhóm Trang Nội Dung (Core Content)
* [cite_start]**Trang Chi Tiết Truyện (Story Detail Page):** * *Nội dung:* Hiển thị ảnh bìa, tên truyện, tác giả, trạng thái, tóm tắt nội dung (Mô tả), danh sách các chương truyện từ cũ đến mới, và khu vực bình luận/đánh giá (Review)[cite: 225, 263].
    * [cite_start]*Gợi ý UI/UX:* Đặt một nút bấm lớn màu Xanh Lá cây nổi bật với dòng chữ **"ĐỌC & NGHE NGAY"** hoặc **"NGHE TIẾP CHƯƠNG X"** để kích thích hành động[cite: 255, 272].
* [cite_start]**Trang Phòng Đọc & Phát Audio (Reader & Player Page):** * *Nội dung:* Đây là trang quan trọng nhất, chứa nội dung văn bản chữ của từng chương và kích hoạt trình đọc Web Speech API[cite: 222, 233, 261].
    * [cite_start]*Gợi ý UI/UX:* Tích hợp thanh công cụ tùy chỉnh (đổi font chữ, cỡ chữ, chế độ sáng/tối bảo vệ mắt)[cite: 257, 273]. [cite_start]Phía dưới ghim cố định thanh Player Bar màu Nâu gỗ điều khiển âm thanh (Play, Pause, Tua, Chọn tốc độ đọc, Chọn giọng đọc)[cite: 265, 266, 267].

### 3. Nhóm Trang Cá Nhân & Bản Quyền (User Account)
* **Trang Đăng Nhập / Đăng Ký (Auth Pages):** Giao diện tối giản để người dùng đăng nhập bằng Email, số điện thoại hoặc tài khoản Mạng xã hội (Google, Facebook).
* [cite_start]**Trang Tủ Sách Cá Nhân (User Dashboard / Library):** * *Nội dung:* Nơi lưu trữ "Truyện đang theo dõi", "Lịch sử truyện đã đọc/nghe" (tự động đánh dấu vị trí chương và phút giây đang nghe dở) và "Truyện đã tải xuống" (nếu có)[cite: 224, 271].
* **Trang Hồ Sơ & Ví Tiền (Profile & Wallet):** Chỉnh sửa thông tin cá nhân, đổi mật khẩu và quản lý số dư (nếu web của bạn có tính năng nạp tiền mua chương VIP, mở khóa giọng đọc AI nâng cao hoặc ủng hộ tác giả).

---

## II. Phân Hệ Quản Trị & Biên Tập (Giao Diện Admin - CMS)

[cite_start]Hệ thống này phục vụ cho bạn (Admin) hoặc các biên tập viên để vận hành toàn bộ dữ liệu chữ và tài khoản, kết nối trực tiếp với database Node.js[cite: 187].

### 1. Quản Lý Nội Dung (Content Management)
* **Trang Tổng Quan (Dashboard):** Hiển thị biểu đồ thống kê số lượng người truy cập (Traffic), số lượt nghe máy TTS hôm nay, truyện nào đang được nghe nhiều nhất, doanh thu (nếu có).
* [cite_start]**Trang Quản Lý Truyện (Story Management):** * Thêm mới, sửa, xóa thông tin một bộ truyện (Tên, Tác giả, Thể loại, Upload ảnh bìa lên Cloud Storage)[cite: 173, 225].
* **Trang Biên Tập Chương (Chapter Management):** * Nơi đăng tải nội dung chữ cho từng chương. [cite_start]Bạn có thể tự viết/copy text vào hoặc quản lý danh sách các chương đã cào tự động về hệ thống[cite: 224].

### 2. Quản Lý Hệ Thống Ngầm (System & Automation)
* **Trang Cấu Hình Công Cụ Cào (Crawler/Spider Config):**
    * [cite_start]*Nội dung:* Nơi bạn thiết lập các link nguồn (từ các web truyện khác), cấu hình tần suất tự động chạy ngầm (Cron Jobs) để Node.js Backend tự đi "quét" và mang chương mới về mà bạn không cần làm thủ công[cite: 192, 193].
* [cite_start]**Trang Quản Lý Người Dùng (User Management):** * Danh sách tất cả thành viên, phân quyền (User thường, Thành viên VIP, Biên tập viên, Admin), khóa/mở khóa các tài khoản vi phạm chính sách cộng đồng[cite: 224].
* **Trang Kiểm Duyệt Bình Luận (Moderation Page):**
    * Phê duyệt hoặc xóa các bình luận, đánh giá truyện mang tính chất spam hoặc tiêu cực từ phía người dùng ngoài trang chủ.