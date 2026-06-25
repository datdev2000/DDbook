/**
 * Public Story API Controller
 * Base path: /api/v1/stories
 *
 * Dùng cho Frontend User (không cần đăng nhập trừ các route VIP).
 */

import { Request, Response } from 'express';
import Story from '../../models/Story';
import Chapter from '../../models/Chapter';

// ─── Public API ────────────────────────────────────────────────────────────────

export const StoryApiController = {

  /**
   * GET /api/v1/stories
   * Lấy danh sách truyện với phân trang, lọc, sắp xếp.
   *
   * Query params:
   *   page     (default 1)
   *   limit    (default 20, max 50)
   *   search   — tìm theo tên / tác giả
   *   genre    — lọc theo thể loại
   *   status   — "Đang ra" | "Full"
   *   isVip    — "true" | "false"
   *   sort     — "newest" (default) | "views" | "chapters"
   */
  list: async (req: Request, res: Response) => {
    try {
      const page  = Math.max(1, parseInt(req.query.page  as string) || 1);
      const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 20));
      const skip  = (page - 1) * limit;

      const search = (req.query.search as string)?.trim();
      const genre  = req.query.genre  as string;
      const status = req.query.status as string;
      const isVip  = req.query.isVip  as string;
      const sort   = req.query.sort   as string ?? 'newest';

      const query: Record<string, any> = {};

      if (search) {
        query.$or = [
          { title:  { $regex: search, $options: 'i' } },
          { author: { $regex: search, $options: 'i' } },
        ];
      }
      if (genre)  query.genres = genre;
      if (status) query.status = status;
      if (isVip !== undefined && isVip !== '') query.isVip = isVip === 'true';

      const sortMap: Record<string, Record<string, 1 | -1>> = {
        newest:   { updatedAt: -1 },
        views:    { views: -1 },
        chapters: { chaptersCount: -1 }, // requires aggregation (see note below)
      };
      const sortObj = sortMap[sort] ?? sortMap.newest;

      const [stories, total] = await Promise.all([
        Story.find(query)
          .populate('chaptersCount')
          .select('title slug author genres status isVip views coverImage updatedAt')
          .sort(sortObj)
          .skip(skip)
          .limit(limit)
          .lean({ virtuals: true }),
        Story.countDocuments(query),
      ]);

      return res.json({
        success: true,
        data: stories,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1,
        },
      });
    } catch (err: any) {
      console.error('[StoryAPI.list]', err);
      return res.status(500).json({ success: false, error: 'Lỗi máy chủ!' });
    }
  },

  /**
   * GET /api/v1/stories/featured
   * Top truyện nổi bật: views cao nhất + mới nhất.
   * Dùng cho homepage slider / banner.
   */
  featured: async (_req: Request, res: Response) => {
    try {
      const stories = await Story.find()
        .populate('chaptersCount')
        .select('title slug author genres status coverImage views updatedAt')
        .sort({ views: -1, updatedAt: -1 })
        .limit(10)
        .lean({ virtuals: true });

      return res.json({ success: true, data: stories });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Lỗi máy chủ!' });
    }
  },

  /**
   * GET /api/v1/stories/recently-updated
   * Truyện mới cập nhật chương gần đây nhất.
   */
  recentlyUpdated: async (req: Request, res: Response) => {
    try {
      const limit = Math.min(50, parseInt(req.query.limit as string) || 20);

      const stories = await Story.find()
        .populate('chaptersCount')
        .select('title slug author genres status coverImage views updatedAt')
        .sort({ updatedAt: -1 })
        .limit(limit)
        .lean({ virtuals: true });

      return res.json({ success: true, data: stories });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Lỗi máy chủ!' });
    }
  },

  /**
   * GET /api/v1/stories/genres
   * Trả về danh sách tất cả thể loại hiện có trong hệ thống.
   */
  genres: async (_req: Request, res: Response) => {
    try {
      const genres = await Story.distinct('genres');
      return res.json({ success: true, data: genres.filter(Boolean).sort() });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Lỗi máy chủ!' });
    }
  },

  /**
   * GET /api/v1/stories/:slug
   * Chi tiết một truyện theo slug (SEO-friendly URL).
   * Tự động tăng lượt xem.
   */
  detail: async (req: Request, res: Response) => {
    try {
      const { slug } = req.params;

      const story = await Story.findOneAndUpdate(
        { slug },
        { $inc: { views: 1 } },  // tăng view mỗi lần xem
        { new: true }
      )
        .populate('chaptersCount')
        .lean({ virtuals: true });

      if (!story) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy truyện!' });
      }

      // Lấy 3 chương mới nhất để preview
      const latestChapters = await Chapter.find({ storyId: story._id })
        .select('chapterNumber title slug createdAt')
        .sort({ chapterNumber: -1 })
        .limit(3)
        .lean();

      return res.json({
        success: true,
        data: {
          ...story,
          latestChapters,
        },
      });
    } catch (err: any) {
      console.error('[StoryAPI.detail]', err);
      return res.status(500).json({ success: false, error: 'Lỗi máy chủ!' });
    }
  },

  /**
   * GET /api/v1/stories/:slug/chapters
   * Danh sách tất cả chương của truyện (có phân trang).
   */
  chapters: async (req: Request, res: Response) => {
    try {
      const { slug } = req.params;
      const page  = Math.max(1, parseInt(req.query.page  as string) || 1);
      const limit = Math.min(100, parseInt(req.query.limit as string) || 50);
      const skip  = (page - 1) * limit;

      const story = await Story.findOne({ slug }).select('_id title').lean();
      if (!story) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy truyện!' });
      }

      const [chapters, total] = await Promise.all([
        Chapter.find({ storyId: story._id })
          .select('chapterNumber title slug isVip createdAt')
          .sort({ chapterNumber: 1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Chapter.countDocuments({ storyId: story._id }),
      ]);

      return res.json({
        success: true,
        story: { _id: story._id, title: story.title },
        data: chapters,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (err: any) {
      console.error('[StoryAPI.chapters]', err);
      return res.status(500).json({ success: false, error: 'Lỗi máy chủ!' });
    }
  },

  /**
   * GET /api/v1/stories/:slug/chapters/:chapterNumber
   * Nội dung một chương cụ thể.
   * Chương VIP cần middleware xác thực bổ sung (không xử lý ở đây).
   */
  chapterDetail: async (req: Request, res: Response) => {
    try {
      const { slug, chapterNumber } = req.params;
      const num = parseInt(String(chapterNumber));

      const story = await Story.findOne({ slug }).select('_id title slug').lean();
      if (!story) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy truyện!' });
      }

      const chapter = await Chapter.findOne({ storyId: story._id, chapterNumber: num }).lean();
      if (!chapter) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy chương!' });
      }

      // Điều hướng chương trước / sau
      const [prevChapter, nextChapter] = await Promise.all([
        Chapter.findOne({ storyId: story._id, chapterNumber: num - 1 })
          .select('chapterNumber title slug').lean(),
        Chapter.findOne({ storyId: story._id, chapterNumber: num + 1 })
          .select('chapterNumber title slug').lean(),
      ]);

      return res.json({
        success: true,
        story:   { _id: story._id, title: story.title, slug: story.slug },
        data:    chapter,
        navigation: {
          prev: prevChapter ?? null,
          next: nextChapter ?? null,
        },
      });
    } catch (err: any) {
      console.error('[StoryAPI.chapterDetail]', err);
      return res.status(500).json({ success: false, error: 'Lỗi máy chủ!' });
    }
  },
};
