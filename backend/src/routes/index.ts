import { Router } from 'express';
// import storyRoutes from './api/story.routes';
import storyRoutes from './api/story.api.routes';
import authRoutes from './api/auth.routes';

import adminDashboard from './admin/dashboard.route'
import adminStories from './admin/stories.route'
import adminChapter from './admin/chapter.route'

const rootRouter = Router();

rootRouter.use('/', adminDashboard);
rootRouter.use('/stories', adminStories);
rootRouter.use('/stories/:storyId/chapters', adminChapter);



// ================= API =================
rootRouter.use('/api', storyRoutes);
rootRouter.use('/api/auth', authRoutes);

export default rootRouter;