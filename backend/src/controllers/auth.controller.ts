import { Request, Response } from 'express';
import User from '../models/User';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export const AuthController = {
  // Đăng ký (dành cho User hoặc Admin tạo tài khoản nội bộ)
  register: async (req: Request, res: Response) => {
    try {
      const { username, email, password, role } = req.body;
      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = new User({
        username,
        email,
        passwordHash: hashedPassword,
        role: role || 'user' // Admin có thể chỉ định vai trò 'editor' khi tạo
      });

      await newUser.save();
      return res.status(201).json({ message: 'Tạo tài khoản thành công!' });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  },

  // Đăng nhập Admin / CMS
  login: async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });

      if (!user || user.isBanned) {
        return res.status(401).json({ message: 'Tài khoản không tồn tại hoặc đã bị khóa!' });
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) return res.status(401).json({ message: 'Mật khẩu không chính xác!' });

      // Tạo JWT Token chứa thông tin vai trò (Role)
      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET || 'supersecret',
        { expiresIn: '7d' }
      );

      return res.status(200).json({
        token,
        user: { id: user._id, username: user.username, role: user.role }
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  },

  // [ADMIN ONLY] Quản lý thành viên: Thay đổi quyền, Khóa/Mở khóa tài khoản
  updateUserStatus: async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const { role, isBanned, banReason } = req.body;

      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { role, isBanned, banReason },
        { new: true }
      ).select('-passwordHash');

      if (!updatedUser) return res.status(404).json({ message: 'Không tìm thấy người dùng!' });
      return res.status(200).json({ message: 'Cập nhật trạng thái user thành công!', data: updatedUser });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  },

  // [ADMIN ONLY] Lấy danh sách toàn bộ thành viên phân trang
  getAllUsers: async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const skip = (page - 1) * limit;

      const users = await User.find().select('-passwordHash').skip(skip).limit(limit).sort({ createdAt: -1 });
      const total = await User.countDocuments();

      return res.status(200).json({ data: users, total, page, totalPages: Math.ceil(total / limit) });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }
};