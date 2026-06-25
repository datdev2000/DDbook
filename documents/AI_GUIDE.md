# DDbook — Tài Liệu Dành Cho AI

> Đọc file này TRƯỚC KHI làm bất kỳ task nào trong dự án DDbook.

---

## 1. Tổng Quan Dự Án

DDbook là web đọc truyện kết hợp Audio TTS (Text-to-Speech) dùng **Web Speech API của trình duyệt** — không có file audio lưu trữ, không cần server xử lý âm thanh.

**Stack:**
- Frontend: Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4 + FontAwesome
- Backend: Node.js + Express 5 + Mongoose 9 + MongoDB Atlas
- Auth: JWT Bearer token (lưu `localStorage`, không dùng cookie cho API)
- Image upload: multer (backend), lưu `/public/uploads/` hoặc Cloud Storage

**Cổng mặc định:** Frontend `3000`, Backend `5000`

---

## 2. Cấu Trúc Thư Mục

```
DDbook/
├── frontend/
│   ├── src/
│   │   ├── app/                     # Next.js App Router
│   │   │   ├── page.tsx             # Trang chủ
│   │   │   ├── truyen/[slug]/       # Chi tiết truyện
│   │   │   │   └── [chapter]/       # Phòng đọc chương
│   │   │   ├── dang-nhap/           # Trang đăng nhập
│   │   │   ├── dang-ky/             # Trang đăng ký
│   │   │   ├── tim-kiem/            # Trang tìm kiếm
│   │   │   └── the-loai/[genre]/    # Trang thể loại
│   │   ├── components/
│   │   │   ├── chapter/             # AudioPlayerBar, ChapterContent...
│   │   │   ├── story/               # StoryHero, ChapterList...
│   │   │   └── ui/story-card.tsx
│   │   ├── context/
│   │   │   └── ChapterContext.tsx   # Chia sẻ content + metadata giữa layout/page
│   │   ├── lib/
│   │   │   ├── api.ts               # API client (fetch wrapper)
│   │   │   └── mock-data.ts         # DỮ LIỆU GIẢ — xóa dần khi kết nối API thật
│   │   ├── hooks/
│   │   │   └── useChapterAudio.ts   # Web Speech API hook
│   │   └── context/
│   │       └── AuthContext.tsx      # User session (token, user info)
│   └── .env.local                   # NEXT_PUBLIC_API_URL=http://localhost:5000
│
└── backend/
    ├── src/
    │   ├── models/                  # User, Story, Chapter, Comment
    │   ├── controllers/api/         # story.api.controller.ts
    │   ├── controllers/admin/       # EJS admin panel controllers
    │   ├── routes/api/              # auth.routes.ts, story.api.routes.ts
    │   ├── routes/admin/            # EJS admin routes
    │   └── middlewares/
    │       └── auth.middleware.ts   # verifyToken, isAdminOrEditor, authMiddleware
    └── .env                         # PORT, MONGO_URI, JWT_SECRET
```

---

## 3. Backend API Contract

**Base URL:** `http://localhost:5000`

### Stories (public, không cần token)

| Method | Path | Query params | Mô tả |
|--------|------|-------------|-------|
| GET | `/api` | `page, limit, search, genre, status, isVip, sort` | Danh sách truyện phân trang |
| GET | `/api/featured` | — | Top truyện nổi bật (views cao) |
| GET | `/api/recently-updated` | `limit` | Truyện mới cập nhật |
| GET | `/api/genres` | — | Danh sách thể loại |
| GET | `/api/:slug` | — | Chi tiết truyện (tăng views) |
| GET | `/api/:slug/chapters` | `page, limit` | Danh sách chương (không có content) |
| GET | `/api/:slug/chapters/:chapterNumber` | — | Nội dung chương |

**Response shape chung:**
```json
{ "success": true, "data": ..., "pagination": { "page", "limit", "total", "totalPages", "hasNext", "hasPrev" } }
```

**Story fields:** `_id, title, slug, author, description, coverImage, genres[], status ("Đang ra"|"Full"), isVip, views, chaptersCount, updatedAt`

**Chapter fields:** `_id, storyId, chapterNumber, title, slug, content, wordCount, isVip, views`

**ChapterDetail response:**
```json
{ "success": true, "story": { "_id", "title", "slug" }, "data": chapter, "navigation": { "prev": chapter|null, "next": chapter|null } }
```

### Auth

| Method | Path | Body | Auth | Mô tả |
|--------|------|------|------|-------|
| POST | `/api/auth/login` | `{ email, password }` | — | Đăng nhập |
| POST | `/api/auth/register` | `{ username, email, password }` | — | Đăng ký tài khoản user |
| GET | `/api/auth/users` | — | Bearer (admin/editor) | Danh sách users |

**Login response:** `{ token, user: { id, username, role } }`

### Upload

| Method | Path | Body | Auth | Mô tả |
|--------|------|------|------|-------|
| POST | `/api/upload/cover` | `multipart: coverImage` | Bearer (admin/editor) | Upload ảnh bìa truyện |

**Upload response:** `{ success: true, url: "/uploads/covers/filename.jpg" }`

---

## 4. Auth Flow (Frontend)

1. User POST `/api/auth/login` → nhận `{ token, user }`
2. Lưu vào `localStorage`: `ddbook_token`, `ddbook_user`
3. Mọi request cần auth: `Authorization: Bearer <token>`
4. `AuthContext` cung cấp `user`, `token`, `login()`, `logout()` cho toàn app
5. Role: `user` | `vip` | `editor` | `admin`

---

## 5. Màu Sắc & Design Tokens

```css
/* Tailwind classes thường dùng */
--bg-main: nền kem sáng (#FDFBF7) / dark: nâu đen (#1A120B)
--wood-dark: #3E2723 (nâu gỗ đậm — navbar, tiêu đề)
--accent-green: #4CAF50 / dark: #81C784 (nút CTA, Play)
```

Trong code dùng class: `text-wood-dark`, `bg-amber-950`, `text-emerald-600`, `bg-amber-500`

---

## 6. Routing Conventions

- Story slug: kebab-case từ tên truyện, VD: `de-ton-chi-ton`
- Chapter URL: `/truyen/{storySlug}/chuong-{number}` — parse số từ slug: `Number('chuong-5'.replace('chuong-', ''))`
- Thể loại URL: `/the-loai/{genre}` — genre là string gốc từ DB (có dấu tiếng Việt), encode với `encodeURIComponent`

---

## 7. Trạng Thái Hiện Tại (tính đến 2026-06-24)

### Đã hoàn thành
- [x] Backend API đầy đủ (stories, chapters, auth)
- [x] Admin panel EJS (CRUD truyện/chương)
- [x] Frontend: trang chi tiết truyện + phòng đọc chương (UI hoàn chỉnh)
- [x] AudioPlayerBar + Web Speech API hook
- [x] ReadingSettings, CommentSection, RatingSection (UI)
- [x] AuthContext, trang đăng nhập/đăng ký
- [x] API client layer (`src/lib/api.ts`)
- [x] ChapterContext mở rộng (storyTitle, chapters, currentChapterId)
- [x] Trang tìm kiếm (`/tim-kiem`)
- [x] Trang thể loại (`/the-loai/[genre]`)
- [x] Upload ảnh bìa (multer backend)
- [x] Trang chủ kết nối real API

### Cần làm (mock data còn lại)
- [ ] Story detail page: vẫn dùng `mockStory` — cần kết nối API
- [ ] Chapter page: vẫn dùng `mockChapter` — cần kết nối API
- [ ] ChapterList layout: `storyTitle` và `chapters` hardcoded
- [ ] CommentSection: chưa có API
- [ ] RatingSection: chưa có API
- [ ] User dashboard (tủ sách, lịch sử đọc)

---

## 8. Các File Quan Trọng

| File | Mục đích |
|------|---------|
| `frontend/src/lib/api.ts` | Tất cả call API — sửa/thêm ở đây trước |
| `frontend/src/context/AuthContext.tsx` | Session user — đừng dùng localStorage trực tiếp |
| `frontend/src/context/ChapterContext.tsx` | Chia sẻ dữ liệu chapter giữa layout và page |
| `backend/src/routes/index.ts` | Mount point của tất cả routes |
| `backend/src/middlewares/auth.middleware.ts` | `verifyToken`, `isAdminOrEditor` |
| `frontend/src/lib/mock-data.ts` | **Dữ liệu giả** — xóa import khi đã kết nối thật |

---

## 9. Lưu Ý Khi Làm Việc

- **Không dùng axios** — frontend chỉ dùng native `fetch` (không có axios trong package.json)
- **Không dùng white (#FFFFFF)** cho nền — dùng `#FDFBF7` hoặc `#F4EFEA`
- **Chapter number** luôn là integer — parse từ slug bằng `Number(chapterSlug.replace('chuong-', ''))`
- `isVip` trên Story = toàn bộ truyện là VIP; `isVipOnly` trên Chapter = chương lẻ VIP
- Backend status enum: `"Đang ra"` và `"Full"` (có dấu tiếng Việt)
- Khi thêm route mới vào backend, mount tại `backend/src/routes/index.ts`
