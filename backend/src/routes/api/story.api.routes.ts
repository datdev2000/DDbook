import { Router } from 'express';
import { StoryApiController } from '../../controllers/api/story.api.controller';
// import { optionalAuth, requireVip } from '../../middlewares/auth.middleware';

const router = Router();

// ─── Collection routes ─────────────────────────────────────────────────────────
router.get('/',                  StoryApiController.list);             // Danh sách + lọc + phân trang
router.get('/featured',          StoryApiController.featured);         // Top nổi bật
router.get('/recently-updated',  StoryApiController.recentlyUpdated);  // Mới cập nhật
router.get('/genres',            StoryApiController.genres);           // Danh sách thể loại

// ─── Single story routes ───────────────────────────────────────────────────────
router.get('/:slug',                          StoryApiController.detail);        // Chi tiết truyện
router.get('/:slug/chapters',                 StoryApiController.chapters);      // Danh sách chương
router.get('/:slug/chapters/:chapterNumber',  StoryApiController.chapterDetail); // Nội dung chương
// VIP chapters: thêm requireVip middleware vào trước StoryApiController.chapterDetail

export default router;
