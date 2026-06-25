# Tài Liệu Định Hướng UI/UX & Bản Sắc Thương Hiệu: DDbook
> **Thương hiệu:** DDbook  
> **Hệ màu chủ đạo:** Nâu gỗ & Xanh lá cây  
> **Nền tảng công nghệ:** Next.js (Frontend) + Node.js (Backend) + Web Speech API (TTS)

---

## I. Ý Nghĩa Hệ Màu & Tâm Lý Học Màu Sắc (Color Psychology)

Sự kết hợp giữa **Nâu gỗ** và **Xanh lá cây** là một lựa chọn cực kỳ thông minh và tinh tế cho một nền tảng đọc và nghe truyện.
* **Cảm giác mang lại:** Tạo không gian thư thái, tự nhiên, mang lại trải nghiệm giống như việc lật mở một cuốn sách giấy đặt trên chiếc bàn gỗ bên cạnh tách trà ấm.
* **Tác động UX:** Trạng thái tinh thần này giúp làm dịu hệ thần kinh, giảm căng thẳng cho mắt, từ đó giữ chân người dùng ở lại trang web lâu hơn để đọc hoặc nghe truyện (giúp tối ưu và giảm tỷ lệ thoát trang - Bounce Rate).

---

## II. Thiết Lập Bảng Màu UI (Color Palette)

Để giao diện cân bằng, không bị xỉn màu hoặc quá chói, hệ thống áp dụng nghiêm ngặt quy tắc phối màu **60 - 30 - 10** (60% Màu chủ đạo/Nền, 30% Màu phụ/Cấu trúc, 10% Màu điểm nhấn).

### 1. Chế độ Nền Sáng (Light Mode) - *Cảm giác "Đọc sách bên cửa sổ"*
* **Màu Nền chính (60%):** Kem nhạt hoặc Giấy Kraft rất sáng (`#FDFBF7` hoặc `#F4EFEA`). Tuyệt đối tránh dùng màu trắng tinh (`#FFFFFF`) vì độ tương phản quá cao với chữ đen sẽ gây nhức mỏi mắt khi đọc lâu.
* **Màu Cấu trúc & Chữ (30%):** Nâu gỗ đậm (`#3E2723` hoặc `#2B1B17`). Màu này được áp dụng cho thanh điều hướng (Navbar), các tiêu đề truyện, tiêu đề danh mục và toàn bộ văn bản chữ của chương truyện.
* **Màu Điểm nhấn & Hành động (10%):** Xanh lá cây dịu hoặc Xanh Sage (`#4CAF50` hoặc `#2E7D32`). Được ưu tiên dùng cho các nút kêu gọi hành động (CTA) cốt lõi: *Nút Play (Nghe truyện)*, *Nút Đọc Tiếp*, *Nút Đăng Ký VIP*.

### 2. Chế độ Nền Tối (Dark Mode) - *Cảm giác "Đọc truyện đêm khuya"*
Đối với một website truyện, Dark Mode là tính năng bắt buộc để bảo vệ mắt người dùng vào ban đêm.
* **Màu Nền chính (60%):** Nâu đen than củi (`#1A120B` hoặc `#1E1A16`). Hạ thấp độ chói tối đa nhưng vẫn giữ được tone gỗ ấm áp của thương hiệu.
* **Màu Cấu trúc & Chữ (30%):** Thẻ thông tin (Cards), các ô chứa nội dung sử dụng màu nâu xám trầm (`#3C342C`). Văn bản chữ chuyển sang màu kem nhẹ (`#E8E2DA`).
* **Màu Điểm nhấn (10%):** Xanh lá Neon dịu (`#81C784` hoặc `#66BB6A`) để đảm bảo các nút bấm quan trọng vẫn nổi bật sắc nét trong đêm tối mà không gây chói mắt.

---

## III. Gợi Ý Thiết Kế Giao Diện trực quan (UI Layout)

Do website **DDbook** là sự giao thoa đặc trưng giữa **Đọc (Truyện chữ)** và **Nghe (Audio tự động qua Web Speech API)**, bố cục cần phân tách tường minh:

### 1. Trang Chủ & Trang Chi Tiết Truyện
* **Hệ thống thẻ truyện (Story Cards):** Hiển thị danh sách truyện theo dạng lưới (Grid). Các ảnh bìa truyện nên bo tròn góc nhẹ (khoảng `8px` đến `12px`) mang lại cảm giác thân thiện, mềm mại như các cuốn sách truyện thiếu nhi hoặc tiểu thuyết.
* **Cấu trúc thẻ thông tin:** Mỗi thẻ gồm Ảnh bìa, Tên truyện (màu Nâu Gỗ), kèm theo một badge nhỏ màu Xanh Lá cây để phân loại trạng thái như `Full`, `Hot`, hoặc `Audio`.

### 2. Trình Phát Audio (Audio Player Component)
Thanh điều khiển âm thanh (Player Bar) được xem là "trái tim" của hệ thống nghe truyện trực tuyến.
* **Thiết kế Sticky:** Khi người dùng nhấn nút nghe, một thanh điều khiển sẽ xuất hiện và ghim cố định (Sticky) dưới cùng màn hình.
* **Phối màu cấu trúc:** Thanh này sở hữu nền màu Nâu Gỗ đậm (thuộc nhóm màu cấu trúc 30%) để tạo bục đỡ vững chãi, trong khi nút điều khiển cốt lõi (Play/Pause) mang sắc Xanh Lá (10% accent) nổi bật hẳn lên.
* **Menu tinh chỉnh phụ:** Các nút chỉnh tốc độ đọc (Speed: `0.75x`, `1x`, `1.5x`) hoặc chọn giọng đọc nên ẩn vào trong một menu pop-up nhỏ, gọn gàng nhằm tránh che mất không gian hiển thị text.

---

## IV. Tối Ưu Hóa Trải Nghiệm Người Dùng (UX)

### 1. Trải nghiệm Đọc kết hợp Nghe (Tính năng cốt lõi)
* **Cuộn trang theo giọng đọc (Auto-scroll):** Khi chạy Web Speech API ở Frontend, hệ thống sẽ sử dụng JavaScript để tính toán vị trí câu/đoạn đang được phát. Giọng đọc chạy đến đâu, màn hình tự cuộn đến đó và tự động *highlight (tô sáng)* nhẹ dòng chữ tương ứng bằng màu xanh lá nhạt. Người dùng có thể vừa rảnh tay nghe, vừa dễ dàng dò mắt theo text nếu muốn.
* **Lưu trạng thái cục bộ (Local State):** Tự động ghi nhớ tiến trình. Nếu người dùng đang nghe chương 5 đến câu thứ 20 rồi tắt trình duyệt, Next.js sẽ lưu lại (qua `localStorage` hoặc đồng bộ về Node.js Backend). Khi quay lại, một nút bấm thông minh hiển thị rõ: *"Nghe tiếp chương 5"* để họ tiếp tục trải nghiệm mà không cần tìm kiếm lại.

### 2. Thiết kế Typography (Nâng niu đôi mắt)
* **Lựa chọn Font chữ linh hoạt:** Cho phép người đọc tùy chỉnh đổi qua lại giữa Font **Sans-serif** (như Inter, Roboto - hiện đại, vuông vắn, dễ nhìn trên thiết bị di động) và Font **Serif có chân** (như Merriweather, Georgia - mang âm hưởng sách giấy cổ điển, văn học).
* **Khoảng cách dòng (Line-height):** Đặt cấu hình tối thiểu từ `1.6` đến `1.8`. Dòng chữ thoáng đãng giúp mắt không bị điều tiết quá nhiều, loại bỏ cảm giác ngột ngạt khi đọc các chương truyện dài hàng nghìn chữ.

### 3. Thiết kế tối ưu cho Thiết bị di động (Mobile First)
Hơn 80% lưu lượng truy cập web truyện đến từ các thiết bị di động khi người dùng nằm trên giường, di chuyển trên xe buýt hoặc thư giãn.
* **Thao tác một tay:** Toàn bộ các nút bấm tương tác lớn như: nút Play/Pause, nút chuyển chương trước/sau phải đặt hoàn toàn ở nửa dưới màn hình — nơi ngón tay cái có thể dễ dàng vuốt và chạm tới mà không cần rướn tay.
* **Chống tắt màn hình ngầm (Wake Lock API):** Trên các trình duyệt di động, Web Speech API đôi khi gặp lỗi tự động dừng đọc khi điện thoại khóa hoặc tắt màn hình để tiết kiệm pin. Tích hợp `Screen Wake Lock API` để giữ màn hình luôn sáng dịu khi truyện đang phát, đảm bảo luồng nghe ổn định và xuyên suốt.

---

## V. Bản Sắc Thương Hiệu & Logo Gợi Ý

* **Ý tưởng Logo:** Biểu tượng một cuốn sách đang mở ra, trong đó các trang giấy được cách điệu mềm mại thành những chiếc lá cây xanh tươi, hoặc hình ảnh một mầm cây nhỏ đang vươn mình mọc lên ngay từ gáy của một cuốn sách gỗ cổ kính.
* **Slogan định vị:** *"DDbook - Chạm không gian chữ, mở thế giới thanh."*