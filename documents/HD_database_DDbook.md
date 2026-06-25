# Tài Liệu Hướng Dẫn Xây Dựng Database — DDbook (Web Truyện Audio/TTS)

> **Stack:** Node.js (Express/NestJS) + MongoDB (NoSQL) / PostgreSQL (SQL)  
> **Phiên bản tài liệu:** 1.0

---

## I. Lựa Chọn Database Phù Hợp

### So sánh MongoDB vs PostgreSQL cho web truyện

| Tiêu chí | MongoDB (NoSQL) | PostgreSQL (SQL) |
|---|---|---|
| Cấu trúc dữ liệu | Document (JSON-like) | Bảng quan hệ (Table) |
| Nội dung chương truyện (text dài) | ✅ Rất phù hợp | ⚠️ Cần TEXT/JSONB |
| Quản lý user, thanh toán, VIP | ⚠️ Cần cẩn thận | ✅ Rất phù hợp |
| Crawl & lưu truyện hàng loạt | ✅ Schema linh hoạt | ⚠️ Cần migration |
| Truy vấn phức tạp (report, thống kê) | ⚠️ Aggregation Pipeline | ✅ SQL mạnh hơn |
| Scale ngang (Sharding) | ✅ Native support | ⚠️ Phức tạp hơn |

### Gợi ý lựa chọn

- **Giai đoạn MVP / cá nhân / team nhỏ:** Dùng **MongoDB** — linh hoạt, ít boilerplate, phù hợp với dữ liệu truyện chữ dạng document.
- **Định hướng scale lớn, có thanh toán / nạp thẻ / VIP:** Dùng **PostgreSQL** hoặc kết hợp cả hai (MongoDB lưu nội dung truyện, PostgreSQL quản lý user và giao dịch).

> Tài liệu này sẽ hướng dẫn **cả MongoDB lẫn PostgreSQL** song song để bạn chọn theo nhu cầu.

---

## II. Thiết Kế Schema / Model

### 1. Collection / Table: `users` — Quản lý tài khoản người dùng

#### MongoDB Schema (Mongoose)

```typescript
// models/User.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  username: string;
  email: string;
  passwordHash: string;
  role: 'user' | 'vip' | 'admin';
  vipExpiredAt?: Date;
  readingHistory: {
    storyId: mongoose.Types.ObjectId;
    chapterId: mongoose.Types.ObjectId;
    lastReadAt: Date;
    progress: number; // % đã đọc trong chương
  }[];
  bookmarks: mongoose.Types.ObjectId[]; // danh sách truyện đã lưu
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    username:     { type: String, required: true, unique: true, trim: true },
    email:        { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role:         { type: String, enum: ['user', 'vip', 'admin'], default: 'user' },
    vipExpiredAt: { type: Date, default: null },
    readingHistory: [
      {
        storyId:    { type: Schema.Types.ObjectId, ref: 'Story' },
        chapterId:  { type: Schema.Types.ObjectId, ref: 'Chapter' },
        lastReadAt: { type: Date, default: Date.now },
        progress:   { type: Number, default: 0 },
      },
    ],
    bookmarks: [{ type: Schema.Types.ObjectId, ref: 'Story' }],
  },
  { timestamps: true }
);

export default mongoose.model<IUser>('User', UserSchema);
```

#### PostgreSQL Schema (SQL)

```sql
CREATE TABLE users (
  id              SERIAL PRIMARY KEY,
  username        VARCHAR(50)  UNIQUE NOT NULL,
  email           VARCHAR(255) UNIQUE NOT NULL,
  password_hash   TEXT NOT NULL,
  role            VARCHAR(10)  NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'vip', 'admin')),
  vip_expired_at  TIMESTAMP,
  created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);
```

---

### 2. Collection / Table: `stories` — Thông tin bộ truyện

#### MongoDB Schema (Mongoose)

```typescript
// models/Story.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IStory extends Document {
  title: string;
  slug: string;          // URL-friendly: "de-ton-chi-ton"
  author: string;
  description: string;
  coverImage: string;    // URL ảnh bìa (Cloudflare R2 / S3)
  genres: string[];      // ['Tiên Hiệp', 'Huyền Huyễn']
  status: 'ongoing' | 'completed' | 'paused';
  totalChapters: number;
  views: number;
  rating: number;
  isVip: boolean;
  source: string;        // URL nguồn (nếu crawl từ web khác)
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const StorySchema = new Schema<IStory>(
  {
    title:         { type: String, required: true },
    slug:          { type: String, required: true, unique: true },
    author:        { type: String, default: 'Đang cập nhật' },
    description:   { type: String, default: '' },
    coverImage:    { type: String, default: '' },
    genres:        [{ type: String }],
    status:        { type: String, enum: ['ongoing', 'completed', 'paused'], default: 'ongoing' },
    totalChapters: { type: Number, default: 0 },
    views:         { type: Number, default: 0 },
    rating:        { type: Number, default: 0, min: 0, max: 10 },
    isVip:     { type: Boolean, default: false },
    source:        { type: String, default: '' },
    tags:          [{ type: String }],
  },
  { timestamps: true }
);

// Index tìm kiếm nhanh
StorySchema.index({ slug: 1 });
StorySchema.index({ genres: 1 });
StorySchema.index({ status: 1, updatedAt: -1 });
StorySchema.index({ title: 'text', description: 'text' }); // Full-text search

export default mongoose.model<IStory>('Story', StorySchema);
```

#### PostgreSQL Schema (SQL)

```sql
CREATE TABLE stories (
  id              SERIAL PRIMARY KEY,
  title           VARCHAR(255) NOT NULL,
  slug            VARCHAR(255) UNIQUE NOT NULL,
  author          VARCHAR(100) DEFAULT 'Đang cập nhật',
  description     TEXT,
  cover_image     TEXT,
  status          VARCHAR(10)  NOT NULL DEFAULT 'ongoing'
                    CHECK (status IN ('ongoing', 'completed', 'paused')),
  total_chapters  INT          NOT NULL DEFAULT 0,
  views           BIGINT       NOT NULL DEFAULT 0,
  rating          NUMERIC(3,1)          DEFAULT 0,
  is_vip     BOOLEAN      NOT NULL DEFAULT FALSE,
  source          TEXT,
  created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Bảng phụ cho genres (many-to-many)
CREATE TABLE genres (
  id   SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE story_genres (
  story_id INT REFERENCES stories(id) ON DELETE CASCADE,
  genre_id INT REFERENCES genres(id)  ON DELETE CASCADE,
  PRIMARY KEY (story_id, genre_id)
);

-- Index
CREATE INDEX idx_stories_slug   ON stories(slug);
CREATE INDEX idx_stories_status ON stories(status, updated_at DESC);
```

---

### 3. Collection / Table: `chapters` — Nội dung chương truyện

> ⚠️ **Lưu ý quan trọng:** Đây là bảng lớn nhất và nặng nhất. Nội dung `content` của mỗi chương có thể dài 3.000–10.000 chữ.

#### MongoDB Schema (Mongoose)

```typescript
// models/Chapter.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IChapter extends Document {
  storyId: mongoose.Types.ObjectId;
  chapterNumber: number;
  title: string;
  slug: string;         // "chuong-1", "chuong-2"
  content: string;      // Toàn bộ nội dung chữ — Web Speech API sẽ đọc cái này
  wordCount: number;
  isVip: boolean;
  views: number;
  sourceUrl: string;    // URL gốc nếu crawl
  createdAt: Date;
  updatedAt: Date;
}

const ChapterSchema = new Schema<IChapter>(
  {
    storyId:       { type: Schema.Types.ObjectId, ref: 'Story', required: true },
    chapterNumber: { type: Number, required: true },
    title:         { type: String, required: true },
    slug:          { type: String, required: true },
    content:       { type: String, required: true },
    wordCount:     { type: Number, default: 0 },
    isVip:     { type: Boolean, default: false },
    views:         { type: Number, default: 0 },
    sourceUrl:     { type: String, default: '' },
  },
  { timestamps: true }
);

// Index quan trọng để phân trang chương nhanh
ChapterSchema.index({ storyId: 1, chapterNumber: 1 }, { unique: true });
ChapterSchema.index({ storyId: 1, slug: 1 });

export default mongoose.model<IChapter>('Chapter', ChapterSchema);
```

#### PostgreSQL Schema (SQL)

```sql
CREATE TABLE chapters (
  id              SERIAL PRIMARY KEY,
  story_id        INT    NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  chapter_number  INT    NOT NULL,
  title           VARCHAR(255) NOT NULL,
  slug            VARCHAR(100) NOT NULL,
  content         TEXT   NOT NULL,
  word_count      INT    DEFAULT 0,
  is_vip     BOOLEAN NOT NULL DEFAULT FALSE,
  views           BIGINT  NOT NULL DEFAULT 0,
  source_url      TEXT,
  created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (story_id, chapter_number),
  UNIQUE (story_id, slug)
);

CREATE INDEX idx_chapters_story_number ON chapters(story_id, chapter_number);
```

---

### 4. Collection / Table: `reading_history` — Lịch sử đọc truyện

```typescript
// MongoDB: Nhúng trực tiếp vào User (xem model User ở trên)
// Hoặc tách ra collection riêng nếu cần query phức tạp:

const ReadingHistorySchema = new Schema({
  userId:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
  storyId:   { type: Schema.Types.ObjectId, ref: 'Story', required: true },
  chapterId: { type: Schema.Types.ObjectId, ref: 'Chapter', required: true },
  progress:  { type: Number, default: 0 },  // % đã nghe/đọc trong chương
  updatedAt: { type: Date, default: Date.now },
});
ReadingHistorySchema.index({ userId: 1, storyId: 1 }, { unique: true });
```

```sql
-- PostgreSQL
CREATE TABLE reading_history (
  id              SERIAL PRIMARY KEY,
  user_id         INT NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
  story_id        INT NOT NULL REFERENCES stories(id)  ON DELETE CASCADE,
  chapter_id      INT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  progress        NUMERIC(5,2) DEFAULT 0, -- % đã nghe
  updated_at      TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, story_id)
);
```

---

### 5. Collection / Table: `comments` — Bình luận (tùy chọn)

```typescript
// MongoDB
const CommentSchema = new Schema({
  storyId:   { type: Schema.Types.ObjectId, ref: 'Story', required: true },
  userId:    { type: Schema.Types.ObjectId, ref: 'User',  required: true },
  content:   { type: String, required: true, maxlength: 1000 },
  likes:     { type: Number, default: 0 },
  parentId:  { type: Schema.Types.ObjectId, ref: 'Comment', default: null }, // reply
  createdAt: { type: Date, default: Date.now },
});
CommentSchema.index({ storyId: 1, createdAt: -1 });
```

---

## III. Quan Hệ Giữa Các Bảng (ERD Tổng Quan)

```
users
  ├── (1:N) reading_history  →  stories / chapters
  ├── (1:N) bookmarks        →  stories
  └── (1:N) comments         →  stories

stories
  ├── (1:N) chapters
  ├── (N:M) genres           (qua story_genres)
  └── (1:N) comments
```

---

## IV. Kết Nối Database Trong Node.js

### Kết nối MongoDB (Mongoose)

```typescript
// config/db.ts
import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI as string, {
      dbName: 'ddbook',
    });
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
};

export default connectDB;
```

```typescript
// server.ts — gọi connectDB trước khi lắng nghe port
import connectDB from './config/db';
connectDB();
app.listen(process.env.PORT || 5000, () => console.log('Server running'));
```

### Kết nối PostgreSQL (với Prisma ORM)

```bash
npm install @prisma/client
npx prisma init
```

```prisma
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id             Int      @id @default(autoincrement())
  username       String   @unique
  email          String   @unique
  passwordHash   String
  role           String   @default("user")
  vipExpiredAt   DateTime?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  readingHistory ReadingHistory[]
}

model Story {
  id            Int       @id @default(autoincrement())
  title         String
  slug          String    @unique
  status        String    @default("ongoing")
  totalChapters Int       @default(0)
  views         BigInt    @default(0)
  isVip     Boolean   @default(false)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  chapters      Chapter[]
  genres        StoryGenre[]
}

model Chapter {
  id            Int      @id @default(autoincrement())
  storyId       Int
  chapterNumber Int
  title         String
  slug          String
  content       String
  wordCount     Int      @default(0)
  isVip     Boolean  @default(false)
  story         Story    @relation(fields: [storyId], references: [id])
  @@unique([storyId, chapterNumber])
}
```

---

## V. API Endpoint Tham Chiếu Database

| Method | Endpoint | Mô tả | Query DB |
|--------|----------|-------|----------|
| GET | `/api/stories` | Danh sách truyện (phân trang) | `Story.find().limit().skip()` |
| GET | `/api/stories/:slug` | Chi tiết bộ truyện | `Story.findOne({ slug })` |
| GET | `/api/stories/:slug/chapters` | Danh sách chương (chỉ lấy title + số chương) | `Chapter.find({ storyId }, '-content')` |
| GET | `/api/stories/:slug/chapters/:num` | Nội dung 1 chương (trả về `content` cho TTS) | `Chapter.findOne({ storyId, chapterNumber })` |
| POST | `/api/auth/register` | Đăng ký tài khoản | `User.create(...)` |
| POST | `/api/auth/login` | Đăng nhập | `User.findOne({ email })` |
| PUT | `/api/users/history` | Lưu tiến độ đọc | `upsert ReadingHistory` |
| GET | `/api/users/history` | Lấy lịch sử đọc | `ReadingHistory.find({ userId })` |

---

## VI. Tối Ưu Hiệu Suất Database

### 1. Phân trang chương truyện (Cursor-based pagination)

```typescript
// Tốt hơn skip/limit khi dữ liệu lớn
const chapters = await Chapter.find({
  storyId: story._id,
  chapterNumber: { $gt: lastChapterNumber }, // cursor
})
  .select('chapterNumber title slug isVip') // KHÔNG lấy content ở đây
  .sort({ chapterNumber: 1 })
  .limit(50);
```

### 2. Projection — Không lấy `content` khi không cần

```typescript
// ✅ Chỉ lấy content khi render trang đọc
const chapter = await Chapter.findOne({ storyId, chapterNumber }).select('title content wordCount');

// ✅ Danh sách chương — bỏ qua content
const list = await Chapter.find({ storyId }).select('-content').sort({ chapterNumber: 1 });
```

### 3. Tăng view không block request

```typescript
// Dùng updateOne không chờ kết quả — fire and forget
Story.updateOne({ _id: storyId }, { $inc: { views: 1 } }).exec();
Chapter.updateOne({ _id: chapterId }, { $inc: { views: 1 } }).exec();
// Tiếp tục trả response ngay
res.json(chapter);
```

### 4. Lưu ý với nội dung text dài (MongoDB)

- Giới hạn document MongoDB là **16MB** — với truyện thông thường (max ~50.000 chữ/chương) hoàn toàn an toàn.
- Nếu lo ngại, có thể tách `content` ra collection `chapter_contents` riêng.

---

## VII. Biến Môi Trường (.env)

```bash
# .env
PORT=5000
NODE_ENV=development

# MongoDB
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/ddbook

# PostgreSQL (nếu dùng)
DATABASE_URL=postgresql://user:password@localhost:5432/ddbook

# JWT
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d

# Cloudflare R2 / AWS S3 (lưu ảnh bìa, audio nếu có)
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=ddbook-media
```

---

## VIII. Checklist Trước Khi Deploy

- [ ] Tạo đầy đủ **Index** cho các trường thường xuyên query (slug, storyId, chapterNumber)
- [ ] Không lưu `passwordHash` dưới dạng plain text — dùng **bcrypt** (salt rounds >= 10)
- [ ] Dùng **JWT** cho xác thực, lưu token ở `httpOnly cookie` (không lưu localStorage)
- [ ] Bật **MongoDB Atlas** hoặc **Railway/Supabase** cho PostgreSQL — không tự host DB trên server code
- [ ] Bật **Mongoose strict mode** (mặc định `true`) để tránh lưu field thừa
- [ ] Backup database định kỳ (Atlas có tự động backup, cấu hình giữ 7 ngày)
- [ ] Dùng **connection pooling** — Mongoose tự quản lý, Prisma cũng vậy

---

*Tài liệu này là phần mở rộng của HD_cấu_trúc_dự_án_DDbook.md — đọc kết hợp để có bức tranh toàn cảnh về kiến trúc hệ thống.*
