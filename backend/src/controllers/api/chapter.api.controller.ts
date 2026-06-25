/**
 * Public Chapter API Controller
 * Mounted under /api/v1/stories/:slug/chapters (via story api routes)
 *
 * Endpoints:
 *   GET  /api/v1/stories/:slug/chapters                    — Danh sách chương
 *   GET  /api/v1/stories/:slug/chapters/:chapterNumber     — Nội dung chương
 */

import { Request, Response } from 'express';
import Story   from '../../models/Story';
import Chapter from '../../models/Chapter';

export const ChapterApiController = {

  /**
   * GET /api/v1/stories/:slug/chapters
   * Danh sách chương (không có content, dùng cho mục lục).
   */
  list: async (req: Request, res: Response) => {
    try {
      const { slug } = req.params;
      const page  = Math.max(1, parseInt(req.query.page  as string) || 1);
      const limit = Math.min(100, parseInt(req.query.limit as string) || 50);
      const skip  = (page - 1) * limit;

      const story = await Story.findOne({ slug }).select('_id title slug').lean();
      if (!story) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy truyện!' });
      }

      const [chapters, total] = await Promise.all([
        Chapter.find({ storyId: story._id })
          .select('chapterNumber title slug isVipOnly views wordCount createdAt')
          .sort({ chapterNumber: 1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Chapter.countDocuments({ storyId: story._id }),
      ]);

      return res.json({
        success: true,
        story:   { _id: story._id, title: story.title, slug: story.slug },
        data:    chapters,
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
      console.error('[ChapterAPI.list]', err);
      return res.status(500).json({ success: false, error: 'Lỗi máy chủ!' });
    }
  },

  /**
   * GET /api/v1/stories/:slug/chapters/:chapterNumber
   * Nội dung đầy đủ một chương + điều hướng prev/next.
   *
   * Chương VIP: trả về content rỗng + flag isVipOnly = true.
   * Middleware auth kiểm tra quyền VIP trước khi vào đây.
   */
  detail: async (req: Request, res: Response) => {
    try {
      const { slug, chapterNumber } = req.params;
      const num = parseInt(String(chapterNumber));

      if (isNaN(num) || num < 1) {
        return res.status(400).json({ success: false, message: 'Số chương không hợp lệ!' });
      }

      const story = await Story.findOne({ slug })
        .select('_id title slug author status isVip')
        .lean();

      if (!story) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy truyện!' });
      }

      // Tăng view + lấy nội dung
      const chapter = await Chapter.findOneAndUpdate(
        { storyId: story._id, chapterNumber: num },
        { $inc: { views: 1 } },
        { new: true }
      ).lean();

      if (!chapter) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy chương!' });
      }

      // Nếu chương VIP mà user chưa được xác thực → ẩn nội dung
      // (req.user được gắn bởi optionalAuth middleware)
      const user = (req as any).user;
      const canRead = !chapter.isVipOnly || user?.isVip || user?.role === 'admin';
      const content = canRead ? chapter.content : null;

      // Điều hướng prev / next
      const [prev, next] = await Promise.all([
        Chapter.findOne({ storyId: story._id, chapterNumber: num - 1 })
          .select('chapterNumber title slug').lean(),
        Chapter.findOne({ storyId: story._id, chapterNumber: num + 1 })
          .select('chapterNumber title slug').lean(),
      ]);

      return res.json({
        success: true,
        story: {
          _id:    story._id,
          title:  story.title,
          slug:   story.slug,
          author: story.author,
          status: story.status,
        },
        data: {
          _id:           chapter._id,
          chapterNumber: chapter.chapterNumber,
          title:         chapter.title,
          slug:          chapter.slug,
          content,                      // null nếu bị khoá VIP
          wordCount:     chapter.wordCount,
          views:         chapter.views,
          isVipOnly:     chapter.isVipOnly,
          isLocked:      !canRead,      // flag cho FE hiển thị màn hình khoá
          createdAt:     chapter.createdAt,
        },
        navigation: {
          prev: prev ?? null,
          next: next ?? null,
        },
      });
    } catch (err: any) {
      console.error('[ChapterAPI.detail]', err);
      return res.status(500).json({ success: false, error: 'Lỗi máy chủ!' });
    }
  },
};