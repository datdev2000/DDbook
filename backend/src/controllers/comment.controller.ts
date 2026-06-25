import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import Comment from '../models/Comment';

export const CommentController = {
    getAdminComments: async (req: AuthRequest, res: Response) => {
        try {
            // 1. Định nghĩa tập hợp các giá trị hợp lệ giống như trong Schema Mongoose của bạn
            type ValidStatus = 'pending' | 'approved' | 'spam';

            // 2. Ép kiểu dữ liệu lấy từ query về kiểu ValidStatus
            const status = (req.query.status as ValidStatus) || 'pending';

            // 3. Thực hiện truy vấn (Lúc này TypeScript đã hiểu và cho qua)
            const comments = await Comment.find({ status })
                .populate('userId', 'username email')
                .populate('storyId', 'title')
                .sort({ createdAt: -1 });

            return res.status(200).json({ data: comments });
        } catch (error: any) {
            return res.status(500).json({ error: error.message });
        }
    },

    // Phê duyệt hoặc đánh dấu spam bình luận
    moderateComment: async (req: AuthRequest, res: Response) => {
        try {
            const { id } = req.params;
            const { status } = req.body; // 'approved' hoặc 'spam'

            const updatedComment = await Comment.findByIdAndUpdate(id, { status }, { new: true });
            if (!updatedComment) return res.status(404).json({ message: 'Bình luận không tồn tại!' });

            return res.status(200).json({ message: `Đã chuyển trạng thái bình luận thành: ${status}`, data: updatedComment });
        } catch (error: any) {
            return res.status(500).json({ error: error.message });
        }
    }
};