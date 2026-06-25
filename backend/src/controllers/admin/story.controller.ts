import { Request, Response } from 'express';
import slugify from 'slugify';
import Story from '../../models/Story';
import Chapter from '../../models/Chapter';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeSlug(title: string): string {
  const base = slugify(title, { lower: true, locale: 'vi', remove: /[*+~.()'"!:@]/g });
  return `${base}-${Date.now()}`;
}

// ─── Admin Controller ──────────────────────────────────────────────────────────

export const AdminStoryController = {

  /** GET stories
   *  Render trang danh sách truyện với phân trang + tìm kiếm + lọc
   */
  index: async (req: Request, res: Response) => {
    try {
      const page   = Math.max(1, parseInt(req.query.page   as string) || 1);
      const limit  = Math.max(1, parseInt(req.query.limit  as string) || 15);
      const skip   = (page - 1) * limit;

      const search = (req.query.search as string)?.trim();
      const status = req.query.status  as string;
      const isVip  = req.query.isVip   as string;

      // Build dynamic query
      const query: Record<string, any> = {};

      if (search) {
        query.$or = [
          { title:  { $regex: search, $options: 'i' } },
          { author: { $regex: search, $options: 'i' } },
        ];
      }
      if (status) query.status = status;
      if (isVip !== undefined && isVip !== '') query.isVip = isVip === 'true';

      const [rawStories, totalStories] = await Promise.all([
        Story.find(query)
          .populate('chaptersCount')
          .sort({ updatedAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean({ virtuals: true }),
        Story.countDocuments(query),
      ]);

      const stories = rawStories.map((s: any) => ({
        _id:      s._id,
        title:    s.title,
        slug:     s.slug,
        author:   s.author,
        category: s.genres?.[0] ?? 'Chưa rõ',
        chapters: s.chaptersCount ?? 0,
        status:   s.status,
        views:    s.views ?? 0,
        isVip:    s.isVip,
        coverImage: s.coverImage,
      }));

      return res.render('admin/stories/index', {
        stories,
        search:  search ?? '',
        statusFilter: status ?? '',
        isVipFilter:  isVip  ?? '',
        pagination: {
          currentPage: page,
          totalPages:  Math.ceil(totalStories / limit),
          totalStories,
          limit,
        },
      });
    } catch (err: any) {
      console.error('[AdminStory.index]', err);
      return res.status(500).send('Lỗi máy chủ: ' + err.message);
    }
  },

  /** POST stories
   *  Thêm truyện mới qua HTML Form (redirect sau khi lưu)
   */
  create: async (req: Request, res: Response) => {
    try {
      const { title, author, category, status, description, isVip } = req.body;

      if (!title?.trim()) {
        return res.status(400).send('Tên truyện không được để trống!');
      }

      const slug = makeSlug(title);

      await Story.create({
        title:       title.trim(),
        slug,
        author:      author?.trim() || 'Ẩn danh',
        genres:      category ? [category] : [],
        status:      status   || 'Đang ra',
        description: description?.trim() || 'Chưa có mô tả',
        isVip:       isVip === 'on' || isVip === 'true',
      });

      return res.redirect('/stories');
    } catch (err: any) {
      console.error('[AdminStory.create]', err);
      return res.status(500).send('Lỗi thêm truyện: ' + err.message);
    }
  },

  /** PUT /stories/:id
   *  Cập nhật truyện (AJAX JSON)
   */
  update: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { title, author, category, status, description, isVip } = req.body;

      const updates: Record<string, any> = {};

      if (title !== undefined) {
        updates.title = title.trim();
        updates.slug  = makeSlug(title);
      }
      if (author      !== undefined) updates.author      = author.trim() || 'Ẩn danh';
      if (category    !== undefined) updates.genres      = category ? [category] : [];
      if (status      !== undefined) updates.status      = status;
      if (description !== undefined) updates.description = description.trim();
      if (isVip       !== undefined) updates.isVip       = isVip === true || isVip === 'true';

      const updated = await Story.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy truyện!' });
      }

      return res.json({ success: true, message: 'Cập nhật thành công!', data: updated });
    } catch (err: any) {
      console.error('[AdminStory.update]', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  /** DELETE /stories/:id
   *  Xóa truyện + cascade xóa toàn bộ chương (AJAX JSON)
   */
  destroy: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const deleted = await Story.findByIdAndDelete(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy truyện!' });
      }

      // Cascade: xóa toàn bộ chương thuộc truyện này
      const { deletedCount } = await Chapter.deleteMany({ storyId: id });

      return res.json({
        success: true,
        message: `Đã xóa truyện và ${deletedCount} chương liên quan.`,
      });
    } catch (err: any) {
      console.error('[AdminStory.destroy]', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  // /** GET /stories/:id/chapters
  //  *  Render trang quản lý chương của một truyện
  //  */
  // manageChapters: async (req: Request, res: Response) => {
  //   try {
  //     const { id } = req.params;
  //     const story = await Story.findById(id);
  //     if (!story) {
  //       return res.status(404).send('Không tìm thấy truyện!');
  //     }

  //     const chapters = await Chapter.find({ storyId: id }).sort({ chapterNumber: 1 }).lean();

  //     return res.render('admin/chapters/chapters', { story, chapters });
  //   } catch (err: any) {
  //     console.error('[AdminStory.manageChapters]', err);
  //     return res.status(500).send('Lỗi máy chủ: ' + err.message);
  //   }
  // },
};
