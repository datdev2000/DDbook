# Tài Liệu Hướng Dẫn Xây Dựng Web Truyện Audio / TTS
> **Frontend:** Next.js  
> **Backend:** Node.js (Express / NestJS)

---

## I. Phân Tích Lựa Chọn Kiến Trúc Hệ Thống

### 1. Xây dựng web truyện Audio với Next.js có hợp lý không?
[cite_start]Xây dựng một website truyện Audio bằng **Next.js** là một lựa chọn **rất hợp lý và hợp xu hướng** hiện tại[cite: 1]. [cite_start]Next.js mạnh về SEO, tốc độ tải trang đầu (SSR/SSG), và trải nghiệm người dùng mượt mà (Single Page Application) — những yếu tố cực kỳ quan trọng đối với một trang web giải trí/nghe nhìn[cite: 2].

### 2. Có cần Backend (BE) riêng không?
[cite_start]Câu trả lời phụ thuộc vào quy mô dự án và định hướng lâu dài của bạn[cite: 3]. [cite_start]Có 2 phương án chính để cân nhắc[cite: 4]:

#### **Phương án 1: Next.js Toàn Diện (Không cần BE riêng)**
[cite_start]Next.js là một framework Full-stack[cite: 5]. [cite_start]Bạn hoàn toàn có thể viết cả Frontend và API Routes (Backend) trong cùng một dự án Next.js, kết nối trực tiếp đến Database (MongoDB, PostgreSQL, Prisma...)[cite: 6].
* [cite_start]**Khi nào nên chọn:** * Dự án cá nhân, đồ án, hoặc sản phẩm MVP cần làm nhanh để thử nghiệm thị trường[cite: 7].
  * [cite_start]Bạn làm việc một mình (Solo Developer) hoặc team nhỏ 2-3 người[cite: 8].
  * [cite_start]Số lượng người dùng và lượng truyện ở mức vừa phải[cite: 9].
* [cite_start]**Ưu điểm:** Triển khai siêu nhanh (deploy lên Vercel chạy cả FE và API) [cite: 10][cite_start], tiết kiệm chi phí thuê server giai đoạn đầu [cite: 11][cite_start], và chia sẻ Type giữa FE-BE dễ dàng bằng TypeScript[cite: 12].

#### **Phương án 2: Next.js + Backend riêng biệt (Node.js, Laravel, .NET...)**
[cite_start]Next.js chỉ đóng vai trò làm giao diện (Frontend) và gọi API từ một server Backend độc lập[cite: 14].
* [cite_start]**Khi nào nên chọn:** Định hướng dự án scale lớn (hàng nghìn bộ truyện, hàng vạn tập audio) [cite: 15][cite_start], có lượng truy cập đồng thời lớn (High Traffic) [cite: 16][cite_start], hoặc team có sự phân chia rõ ràng giữa nhóm làm FE và BE[cite: 17].
* [cite_start]**Tại sao web truyện audio cần cân nhắc BE riêng?** Web truyện audio có hai đặc thù rất nặng về tài nguyên[cite: 18, 19]:
  1. [cite_start]*Xử lý File Audio (Streaming):* Cần BE mạnh để xử lý luồng streaming audio (gửi file theo từng chunk), tối ưu băng thông, chống download lậu[cite: 19]. [cite_start]Nếu chạy chung trên Serverless của Vercel khi dùng Next.js thuần sẽ dễ bị dính giới hạn về *Timeout* và *Payload size*[cite: 20].
  2. [cite_start]*Hệ thống Quản lý (CMS/Admin Panel):* Việc cào truyện (Crawl dữ liệu), upload file hàng loạt yêu cầu các tác vụ chạy ngầm (Cron Jobs, Queue/Worker) kéo dài, điều mà Next.js thuần không tối ưu[cite: 21, 22].

> **Gợi ý kiến trúc tối ưu đi đường dài:**
> [cite_start]* **Frontend:** Next.js (App Router) giúp tối ưu SEO và tốc độ load.
> * **Backend riêng:** Node.js/Express hoặc NestJS (nếu thích TS), Laravel (nếu mạnh về PHP) để lo xác thực, lưu log, quản lý playlist, và băm nhỏ file audio[cite: 24, 25].
> [cite_start]* **Lưu trữ File Audio:** Tuyệt đối không lưu trực tiếp trên server chạy code[cite: 26]. [cite_start]Hãy dùng các dịch vụ Cloud Storage như Amazon S3, Cloudflare R2, hoặc Supabase Storage [cite: 27][cite_start], kết hợp với CDN (như Cloudflare) để truyền tải với độ trễ thấp nhất[cite: 28].

---

## II. Tìm Hiểu Tính Năng Đọc Tự Động (Text-to-Speech)

Tính năng đọc thẳng text từ web bằng giọng đọc tự động gọi là **TTS (Text-to-Speech - Chuyển đổi văn bản thành giọng nói)**[cite: 32]. Công nghệ này hoạt động dựa trên hai phương pháp chính[cite: 33]:

### Cách 1: Sử dụng Web Speech API (Miễn phí, có sẵn của trình duyệt)
Hầu hết các web truyện vừa và nhỏ hoặc các trang báo điện tử hiện nay đang dùng cách này[cite: 34]. Trình duyệt (Chrome, Edge, Safari...) đã tích hợp sẵn một "cơ chế đọc" (Speech Synthesis engine)[cite: 35]. Lập trình viên chỉ cần viết vài dòng code JavaScript là web có thể đọc ngay lập tức mà không tốn chi phí[cite: 36].
* [cite_start]**Cách hoạt động:** Khi bấm nút "Đọc", code JavaScript trên web sẽ lấy đoạn text và gọi lệnh `window.speechSynthesis.speak()`[cite: 37]. [cite_start]Trình duyệt sẽ tự động dùng giọng đọc hệ thống (giọng Google trên Chrome, giọng Microsoft trên Edge) để phát ra loa[cite: 38].
* **Ưu điểm:** Miễn phí 100%, không giới hạn số chữ, tốc độ tải nhanh.
* **Nhược điểm:** Giọng đọc hơi máy móc, vô hồn, ngắt nghỉ đôi khi chưa chuẩn và phụ thuộc vào trình duyệt người dùng.

### Cách 2: Sử dụng API Text-to-Speech từ bên thứ ba (Có trả phí)
Sử dụng các dịch vụ Cloud API của các ông lớn AI như Google Cloud TTS, Microsoft Azure Speech, Amazon Polly, ElevenLabs, Vbee...
* **Cách hoạt động:** Văn bản được gửi lên server AI, server xử lý rồi trả về một file âm thanh (`.mp3` hoặc `.wav`) để website phát lại cho người dùng.
* **Ưu điểm:** Giọng đọc siêu tự nhiên, giống người thật tới 90-95%, có đầy đủ giọng vùng miền (Bắc, Nam, Nam, Nữ).
* **Nhược điểm:** Chi phí rất cao vì tính tiền dựa trên số lượng ký tự (character). Với web truyện chữ có hàng triệu ký tự, chi phí sẽ cực kỳ khổng lồ.

---

## III. Tại Sao Chọn Node.js Làm Backend Cho Web Dùng Web Speech API?

[cite_start]Khi áp dụng **Cách 1 (Web Speech API)**, gánh nặng xử lý âm thanh của Backend được giảm xuống bằng 0 vì trình duyệt của người dùng sẽ tự đảm nhận[cite: 41, 66]. [cite_start]BE lúc này chỉ tập trung vào quản lý cơ sở dữ liệu truyện chữ, tài khoản, phân trang, và tác vụ quản trị (CMS/Crawl truyện)[cite: 41].

[cite_start]So với Laravel và .NET, việc chọn **Node.js** làm Backend riêng biệt là phương án đem lại sự mượt mà và tối ưu nhất[cite: 42]:
* [cite_start]**Đồng bộ ngôn ngữ (JavaScript/TypeScript):** Cả FE (Next.js) và BE (Node.js) đều viết chung một ngôn ngữ[cite: 43]. [cite_start]Nếu dùng TypeScript, bạn có thể chia sẻ các kiểu dữ liệu (Types/Interfaces) giữa FE và BE rất dễ dàng, giúp tốc độ phát triển dự án cực kỳ nhanh[cite: 12, 44, 45].
* [cite_start]**Hệ sinh thái cào dữ liệu (Crawl) mạnh mẽ:** Web truyện chữ rất cần công cụ tự động cào chương mới[cite: 21, 46]. [cite_start]Node.js sở hữu các thư viện cào dữ liệu cực mạnh và dễ dùng như `Cheerio`, `Puppeteer` hay `Playwright`[cite: 47].
* [cite_start]**Xử lý bất đồng bộ cao:** Node.js xử lý các request dạng I/O (như đọc/ghi database, gọi API lấy danh sách truyện) rất nhanh và tốn ít tài nguyên phần cứng[cite: 48].

---

## IV. Kiến Trúc Tổng Quan Và Cấu Trúc Thư Mục Dự Án

### 1. Kiến trúc tổng quan (Architecture)
[cite_start]Vì chọn giải pháp tách rời Frontend và Backend, luồng dữ liệu sẽ hoạt động độc lập qua môi trường API[cite: 14, 74].

* [cite_start]**Frontend (Next.js):** Hiển thị giao diện, xử lý SEO (Server-Side Rendering cho các trang danh mục và chương truyện để Google dễ cào dữ liệu)[cite: 2, 23, 75]. [cite_start]Client sẽ tự lấy text từ Next.js và phát ra tiếng bằng Web Speech API[cite: 33, 37, 76].
* [cite_start]**Backend (Node.js - Express):** Cung cấp dữ liệu qua RESTful API[cite: 14, 77]. [cite_start]Xử lý các logic: quản lý tài khoản, lưu lịch sử đọc, phân trang dữ liệu, và chạy công cụ tự động cào truyện (Crawl)[cite: 21, 25, 78].
* [cite_start]**Database:** Chọn **MongoDB** (NoSQL - hợp với cấu trúc chương truyện là dạng text dài, không định hình) hoặc **PostgreSQL** (SQL - nếu cần quản lý user, nạp thẻ, thanh toán chặt chẽ)[cite: 6, 79].

### 2. Cấu trúc thư mục Dự án Frontend (Next.js - App Router)
[cite_start]Khuyên dùng cấu trúc **Next.js 14+ App Router** sử dụng TypeScript để tối ưu hóa SEO tốt nhất cho từng bộ truyện[cite: 12, 23, 80].

```text
audio-story-frontend/
├── public/                  # Chứa file tĩnh (logo, icons, ảnh mặc định...)
├── src/
│   ├── app/                 # Thư mục Routing chính của Next.js (App Router)
│   │   ├── layout.tsx       # Giao diện tổng (Navbar, Footer, Providers)
│   │   ├── page.tsx         # Trang chủ (Danh sách truyện hot, truyện mới)
│   │   ├── login/           # Trang đăng nhập
│   │   ├── the-loai/        # Trang danh mục (thể loại truyện)
│   │   └── truyen/
│   │       ├── [slug]/      # Chi tiết truyện (Ví dụ: /truyen/de-ton)
│   │       │   ├── page.tsx
│   │       │   └── [chuong]/ # Chi tiết chương & Trình đọc TTS (/truyen/de-ton/chuong-1)
│   │       │       └── page.tsx
│   ├── components/          # Các component dùng chung tái sử dụng
│   │   ├── AudioPlayer.tsx  # Giao diện điều khiển Web Speech API (Play, Pause, Speed...)
│   │   ├── StoryCard.tsx    # Card hiển thị bọc ảnh/tên truyện ngoài trang chủ
│   │   └── Navbar.tsx
│   ├── hooks/               # Các custom hooks (Ví dụ: useSpeechSynthesis.ts để xử lý giọng đọc)
│   ├── services/            # Nơi gọi API sang Node.js Backend (sử dụng fetch hoặc axios)
│   │   ├── api.ts
│   │   └── storyService.ts
│   └── types/               # Định nghĩa các kiểu dữ liệu TypeScript (Story, Chapter, User...)
├── package.json
└── tailwind.config.js       # Cấu hình giao diện Tailwind CSS

### 3. Cấu trúc thư mục Dự án Backend (Node.js - Express)
Cấu trúc phổ biến và trực quan với Express (MVC/Layered Architecture) viết bằng TypeScript:
audio-story-backend/
├── src/
│   ├── config/              # Cấu hình Database, biến môi trường (env)...
│   │   └── db.ts
│   ├── controllers/         # Nơi xử lý Logic sau khi tiếp nhận Request từ Route
│   │   ├── auth.controller.ts
│   │   ├── story.controller.ts
│   │   └── chapter.controller.ts
│   ├── middlewares/         # Các bộ lọc kiểm tra (Check Login, Check VIP...)
│   │   └── auth.middleware.ts
│   ├── models/              # Định nghĩa cấu trúc bảng/schema trong Database
│   │   ├── User.ts
│   │   ├── Story.ts         # Tên truyện, tác giả, mô tả, ảnh đại diện...
│   │   └── Chapter.ts       # Số chương, tiêu đề chương, nội dung chữ (Text)
│   ├── routes/              # Định tuyến các đường dẫn API đầu vào
│   │   ├── index.ts
│   │   ├── auth.routes.ts
│   │   └── story.routes.ts  # Định nghĩa các endpoint dạng: GET /api/stories/:id
│   ├── services/            # Tầng xử lý logic nghiệp vụ sâu
│   │   └── crawler.service.ts # Chứa code Cheerio/Puppeteer để tự động cào truyện
│   └── utils/               # Các hàm tiện ích bổ trợ (Format chữ, mã hóa mật khẩu...)
├── .env                     # Lưu chuỗi kết nối Database, JWT Secret Key...
├── package.json
└── tsconfig.json

## V. Các Điểm Mấu Chốt Khi Triển Khai Hệ Thống
### 1. Chia sẻ dữ liệu qua API: 
* Khi người dùng vào trang /truyen/de-ton/chuong-1 bên Next.js , Frontend sẽ gọi API sang GET http://api.yourdomain.com/stories/de-ton/chapters/1 của Node.js. Node.js thực hiện truy vấn database, lấy phần nội dung chữ (Text) trả về cho Next.js dưới dạng dữ liệu JSON.
### 2. Xử lý Web Speech API (Ở Frontend): 
* Sau khi Next.js nhận được cục dữ liệu Text từ Backend, phía server hoàn toàn không cần xử lý âm thanh gì thêm. Bạn sẽ viết một component AudioPlayer.tsx ở Frontend để truyền đoạn Text này trực tiếp vào tính năng window.speechSynthesis của trình duyệt để nó tự động phát ra giọng đọc.
### 3. Tối ưu SEO tối đa: 
* Nhờ vào cơ chế linh hoạt của Next.js, ở các trang danh mục hay chi tiết chương truyện, bạn nên gọi API lấy dữ liệu ngay từ phía Server (Server Component). Khi đó Google Bot truy cập vào trang web sẽ nhìn thấy ngay đầy đủ tiêu đề, mô tả và nội dung chữ của chương truyện, giúp website đạt thứ hạng tìm kiếm (SEO) rất cao.