/**
 * Admin Chapter Controller
 * Base path: /admin/stories/:storyId/chapters
 *
 * - index:   Render danh sách chương của một truyện
 * - create:  Thêm chương mới (Form POST)
 * - update:  Cập nhật chương (AJAX PUT)
 * - destroy: Xóa chương (AJAX DELETE)
 * - reorder: Đổi số thứ tự chương (AJAX PATCH)
 */

import { Request, Response } from 'express';
import slugify from 'slugify';
import Story   from '../../models/Story';
import Chapter from '../../models/Chapter';

// ─── Helpers ───────────────────────────────────────────────────────────────────

function makeChapterSlug(chapterNumber: number): string {
  return `chuong-${chapterNumber}`;
}

// ─── Controller ────────────────────────────────────────────────────────────────

export const AdminChapterController = {

  /**
   * GET /:storyId/chapters
   * Danh sách chương, phân trang.
   */
  index: async (req: Request, res: Response) => {
    try {
      const { storyId } = req.params;
      const page  = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = 50;
      const skip  = (page - 1) * limit;

      const story = await Story.findById(storyId).lean();
      if (!story) return res.status(404).send('Không tìm thấy truyện!');

      const [chapters, total] = await Promise.all([
        Chapter.find({ storyId })
          .sort({ chapterNumber: 1 })
          .skip(skip)
          .limit(limit)
          .select('-content') // Không cần nội dung ở danh sách
          .lean(),
        Chapter.countDocuments({ storyId }),
      ]);

      return res.render('admin/chapters/index', {
        story,
        chapters,
        pagination: {
          currentPage: page,
          totalPages:  Math.ceil(total / limit),
          total,
        },
      });
    } catch (err: any) {
      console.error('[AdminChapter.index]', err);
      return res.status(500).send('Lỗi máy chủ: ' + err.message);
    }
  },

  /**
   * GET /admin/stories/:storyId/chapters/new
   * Render form thêm chương.
   */
  newForm: async (req: Request, res: Response) => {
    try {
      const { storyId } = req.params;
      const story = await Story.findById(storyId).lean();
      if (!story) return res.status(404).send('Không tìm thấy truyện!');

      // Gợi ý số chương tiếp theo
      const lastChapter = await Chapter.findOne({ storyId })
        .sort({ chapterNumber: -1 })
        .select('chapterNumber')
        .lean();
      const nextNumber = (lastChapter?.chapterNumber ?? 0) + 1;

      return res.render('admin/chapters/form', { story, chapter: null, nextNumber, mode: 'create' });
    } catch (err: any) {
      return res.status(500).send('Lỗi máy chủ: ' + err.message);
    }
  },

  /**
   * POST /admin/stories/:storyId/chapters
   * Thêm chương mới.
   */
  create: async (req: Request, res: Response) => {
    try {
      const { storyId } = req.params as { storyId: string };
      const { chapterNumber, title, content, isVipOnly, sourceUrl } = req.body;

      const num = parseInt(chapterNumber);
      if (!num || num < 1) return res.status(400).send('Số chương không hợp lệ!');
      if (!content?.trim()) return res.status(400).send('Nội dung chương không được để trống!');

      // Kiểm tra trùng số chương
      const existing = await Chapter.findOne({ storyId, chapterNumber: num });
      if (existing) return res.status(409).send(`Chương ${num} đã tồn tại!`);

      await Chapter.create({
        storyId,
        chapterNumber: num,
        title:    title?.trim() || `Chương ${num}`,
        slug:     makeChapterSlug(num),
        content:  content.trim(),
        isVipOnly: isVipOnly === 'on' || isVipOnly === 'true',
        sourceUrl: sourceUrl?.trim() || '',
      });

      // Đồng bộ updatedAt của Story để sort "mới nhất" chính xác
      await Story.findByIdAndUpdate(storyId, { updatedAt: new Date() });

      return res.redirect(`/stories/${storyId}/chapters`);
    } catch (err: any) {
      console.error('[AdminChapter.create]', err);
      return res.status(500).send('Lỗi thêm chương: ' + err.message);
    }
  },

  /**
   * GET /admin/stories/:storyId/chapters/:id/edit
   * Render form sửa chương.
   */
  editForm: async (req: Request, res: Response) => {
    try {
      const { storyId, id } = req.params;
      const [story, chapter] = await Promise.all([
        Story.findById(storyId).lean(),
        Chapter.findOne({ _id: id, storyId }).lean(),
      ]);
      if (!story || !chapter) return res.status(404).send('Không tìm thấy!');

      return res.render('admin/chapters/form', { story, chapter, nextNumber: chapter.chapterNumber, mode: 'edit' });
    } catch (err: any) {
      return res.status(500).send('Lỗi máy chủ: ' + err.message);
    }
  },

  /**
   * PUT /admin/stories/:storyId/chapters/:id
   * Cập nhật chương (AJAX).
   */
  update: async (req: Request, res: Response) => {
    try {
      const { storyId, id } = req.params;
      const { title, content, isVipOnly } = req.body;

      const updates: Record<string, any> = {};
      if (title    !== undefined) updates.title     = title.trim();
      if (content  !== undefined) updates.content   = content.trim();
      if (isVipOnly !== undefined) updates.isVipOnly = isVipOnly === true || isVipOnly === 'true';

      const updated = await Chapter.findOneAndUpdate(
        { _id: id, storyId },
        updates,
        { new: true, runValidators: true }
      );

      if (!updated) return res.status(404).json({ success: false, message: 'Không tìm thấy chương!' });

      await Story.findByIdAndUpdate(storyId, { updatedAt: new Date() });

      return res.json({ success: true, message: 'Cập nhật chương thành công!', data: {
        _id:           updated._id,
        chapterNumber: updated.chapterNumber,
        title:         updated.title,
        wordCount:     updated.wordCount,
        isVipOnly:     updated.isVipOnly,
      }});
    } catch (err: any) {
      console.error('[AdminChapter.update]', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * DELETE /admin/stories/:storyId/chapters/:id
   * Xóa một chương (AJAX).
   */
  destroy: async (req: Request, res: Response) => {
    try {
      const { storyId, id } = req.params;

      const deleted = await Chapter.findOneAndDelete({ _id: id, storyId });
      if (!deleted) return res.status(404).json({ success: false, message: 'Không tìm thấy chương!' });

      return res.json({ success: true, message: `Đã xóa chương ${deleted.chapterNumber}.` });
    } catch (err: any) {
      console.error('[AdminChapter.destroy]', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * PATCH /admin/stories/:storyId/chapters/:id/reorder
   * Đổi số thứ tự chương (AJAX).
   * Body: { newChapterNumber: number }
   */
  reorder: async (req: Request, res: Response) => {
    try {
      const { storyId, id } = req.params;
      const newNum = parseInt(req.body.newChapterNumber);

      if (!newNum || newNum < 1) {
        return res.status(400).json({ success: false, message: 'Số chương không hợp lệ!' });
      }

      // Kiểm tra số mới có bị trùng không
      const conflict = await Chapter.findOne({ storyId, chapterNumber: newNum, _id: { $ne: id } });
      if (conflict) {
        return res.status(409).json({ success: false, message: `Chương ${newNum} đã tồn tại!` });
      }

      const updated = await Chapter.findOneAndUpdate(
        { _id: id, storyId },
        { chapterNumber: newNum, slug: makeChapterSlug(newNum) },
        { new: true }
      );

      if (!updated) return res.status(404).json({ success: false, message: 'Không tìm thấy chương!' });

      return res.json({ success: true, message: 'Đổi thứ tự thành công!', data: updated });
    } catch (err: any) {
      console.error('[AdminChapter.reorder]', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  },
};