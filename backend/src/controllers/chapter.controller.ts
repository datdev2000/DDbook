import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import Chapter from '../models/Chapter';

export const ChapterController = {
  // 1. Thêm chương mới cho một bộ truyện
  createChapter: async (req: AuthRequest, res: Response) => {
    try {
      const { storyId, chapterNumber, title, content } = req.body;

      // Kiểm tra xem chương này đã tồn tại chưa
      const existingChapter = await Chapter.findOne({ storyId, chapterNumber });
      if (existingChapter) {
        return res.status(400).json({ message: `Chương số ${chapterNumber} đã tồn tại trong bộ truyện này!` });
      }

      const newChapter = new Chapter({ storyId, chapterNumber, title, content });
      await newChapter.save();

      return res.status(201).json({ message: 'Đăng chương mới thành công!', data: newChapter });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  },

  // 2. Lấy danh sách các chương thuộc một bộ truyện (Phục vụ Admin duyệt)
  getChaptersByStory: async (req: AuthRequest, res: Response) => {
    try {
      const { storyId } = req.params;
      const chapters = await Chapter.find({ storyId }).select('-content').sort({ chapterNumber: 1 }); // Ẩn bớt content cho nhẹ dữ liệu trả về mạng
      return res.status(200).json({ data: chapters });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  },

  // 3. Sửa nội dung chương
  updateChapter: async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { title, content, chapterNumber } = req.body;

      const updatedChapter = await Chapter.findByIdAndUpdate(
        id, 
        { title, content, chapterNumber }, 
        { new: true }
      );

      if (!updatedChapter) return res.status(404).json({ message: 'Không tìm thấy chương cần sửa!' });
      return res.status(200).json({ message: 'Cập nhật chương thành công!', data: updatedChapter });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }
};