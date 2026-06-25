import { Router } from 'express';


const router = Router();

router.get('/', (req, res) => {
    // Giả lập dữ liệu từ Database gửi sang giao diện EJS
    const stats = {
        traffic: '12,840',
        ttsViews: '45,210',
        crawlerStories: '18 bộ',
        revenue: '3,240,000 đ'
    };
    
    const topStories = [
        { id: 1, title: 'Đấu Phá Thương Khung', author: 'Thiên Tằm Thổ Đậu', views: '14,200', type: 'Chỉ có Audio' },
        { id: 2, title: 'Phàm Nhân Tu Tiên', author: 'Vong Ngữ', views: '11,050', type: 'Truyện chữ + TTS' },
        { id: 3, title: 'Quỷ Bí Chi Chủ', author: 'Ái Tiềm Thủy Đích Ô Tặc', views: '9,840', type: 'Truyện Dịch' }
    ];

    // Render file views/admin/dashboard.ejs và truyền biến dữ liệu vào
    res.render('admin/dashboard', { stats, topStories});
});

export default router;  
