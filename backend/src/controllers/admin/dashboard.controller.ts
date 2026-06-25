import { Response } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import Story from '../../models/Story';
import User from '../../models/User';
import Comment from '../../models/Comment';

export const DashboardController = {
  getOverviewStats: async (req: AuthRequest, res: Response) => {
    try {
      // Đếm song song các trường dữ liệu tổng quan bằng Promise.all nhằm tối ưu hiệu năng
      const [totalStories, totalUsers, pendingComments] = await Promise.all([
        Story.countDocuments(),
        User.countDocuments(),
        Comment.countDocuments({ status: 'pending' })
      ]);

      // Lấy Top 5 truyện có lượt xem cao nhất (Dữ liệu biểu đồ)
      const topStories = await Story.find()
        .sort({ views: -1 })
        .limit(5)
        .select('title views author');

      return res.status(200).json({
        stats: {
          totalStories,
          totalUsers,
          pendingComments,
          todayTtsRequests: Math.floor(Math.random() * 500) + 100 // Giả lập số lượt gọi máy đọc TTS trong ngày nếu chưa lưu log
        },
        topStories
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }
};