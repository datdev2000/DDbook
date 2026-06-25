import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: 'user' | 'vip' | 'editor' | 'admin';
  };
}

// Middleware xác thực Login
export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Truy cập bị từ chối. Không tìm thấy Token!' });
  }

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as any;
    req.user = verified;
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Token không hợp lệ hoặc đã hết hạn!' });
  }
};

// Middleware kiểm tra quyền Admin hoặc Biên tập viên (Editor)
export const isAdminOrEditor = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'editor')) {
    return res.status(430).json({ message: 'Bạn không có quyền thực hiện hành động này!' });
  }
  next();
};


export const authMiddleware = {
  // 1. Kiểm tra người dùng đã đăng nhập chưa (Dành cho các trang công khai cần tài khoản hoặc phòng đọc)
  requireLogin: (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      // Lấy token được lưu trong cookie có tên là 'token'
      const token = req.cookies.token;

      if (!token) {
        // Nếu không có token, điều hướng ngay về trang Login
        return res.redirect('/login');
      }

      // Giải mã và kiểm tra tính hợp lệ của token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'SECRET_KEY_CUA_BAN') as any;

      // Đính kèm thông tin user vào request để các controller phía sau sử dụng
      req.user = {
        id: decoded.id,
        role: decoded.role,
      };

      return next(); // Hợp lệ, cho phép đi tiếp
    } catch (error) {
      // Nếu token hết hạn hoặc giả mạo, xóa cookie lỗi và bắt đăng nhập lại
      res.clearCookie('token');
      return res.redirect('/auth/login');
    }
  },

  // 2. Bộ lọc kiểm tra quyền Admin (Chỉ cho phép Admin hoặc Biên tập viên vào trang quản trị CMS) [cite: 350]
  requireAdmin: (req: AuthRequest, res: Response, next: NextFunction) => {
    // Chạy bộ lọc đăng nhập trước
    authMiddleware.requireLogin(req, res, () => {
      if (req.user && (req.user.role === 'admin' || req.user.role === 'editor')) {
        return next(); // Đúng quyền, cho phép vào trang quản lý
      }

      // Nếu là tài khoản thường nhưng cố tình vào /admin, chuyển hướng sang trang từ chối quyền truy cập hoặc trang chủ
      return res.status(403).render('errors/403', {
        message: 'Bạn không có quyền truy cập vào phân hệ quản trị này!'
      });
    });
  },

  // 3. Middleware bổ trợ: Đẩy thông tin User vào mọi file EJS tự động
  // Giúp thanh Header hiển thị nút "Đăng xuất/Tên User" thay vì nút "Đăng nhập"
  globalUserVars: (req: AuthRequest, res: Response, next: NextFunction) => {
    const token = req.cookies.token;
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'SECRET_KEY_CUA_BAN') as any;
        res.locals.user = decoded; // Biến res.locals giúp file .ejs ở bất kỳ đâu cũng gọi được trực tiếp <%= user.email %>
      } catch (err) {
        res.locals.user = null;
      }
    } else {
      res.locals.user = null;
    }
    next();
  }
};