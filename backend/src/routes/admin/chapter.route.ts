import { Router } from 'express';
import { AdminChapterController } from '../../controllers/admin/chapter.controller';

// Mount tại: /admin/stories/:storyId/chapters
// (mergeParams: true để truy cập được :storyId từ parent router)
const router = Router({ mergeParams: true });

router.get   ('/',               AdminChapterController.index);    // Danh sách chương
router.get   ('/new',            AdminChapterController.newForm);  // Form thêm chương
router.post  ('/',               AdminChapterController.create);   // Lưu chương mới

router.get   ('/:id/edit',       AdminChapterController.editForm); // Form sửa
router.put   ('/:id',            AdminChapterController.update);   // Cập nhật (AJAX)
router.delete('/:id',            AdminChapterController.destroy);  // Xóa (AJAX)
router.patch ('/:id/reorder',    AdminChapterController.reorder);  // Đổi thứ tự (AJAX)

export default router;