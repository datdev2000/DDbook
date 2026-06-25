import { Router } from 'express';
import { AuthController } from '../../controllers/auth.controller';
import { verifyToken, isAdminOrEditor } from '../../middlewares/auth.middleware';

const router = Router();

// Route công khai
router.post('/login', AuthController.login);
router.post('/register', AuthController.register);

// Các route quản trị hệ thống của Admin
router.get('/users', verifyToken, isAdminOrEditor, AuthController.getAllUsers);
router.put('/users/:userId/status', verifyToken, isAdminOrEditor, AuthController.updateUserStatus);
router.post('/users/create-editor', verifyToken, isAdminOrEditor, AuthController.register);

export default router;