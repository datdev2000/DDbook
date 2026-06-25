import { Router } from 'express';
import { AdminStoryController } from '../../controllers/admin/story.controller';
// import { isAdmin } from '../../middlewares/auth.middleware'; // bật khi có auth

const router = Router();

// Tất cả route admin cần qua middleware xác thực
// router.use(isAdmin);

// ─── Danh sách & CRUD ─────────────────────────────────────────────────────────
router.get   ('/',           AdminStoryController.index);           // Render danh sách
router.post  ('/',           AdminStoryController.create);          // Thêm mới (Form POST)
router.put   ('/:id',        AdminStoryController.update);          // Cập nhật (AJAX)
router.delete('/:id',        AdminStoryController.destroy);         // Xóa (AJAX)

// ─── Quản lý chương ───────────────────────────────────────────────────────────
// router.get   ('/:id/chapters', AdminStoryController.manageChapters); // Render quản lý chương

export default router;