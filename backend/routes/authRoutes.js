import { Router } from 'express';
import { login, register, me } from '../controllers/authController.js';
import { protect, allow } from '../middleware/auth.js';
const router = Router();
router.post('/login', login);
router.post('/register', protect, allow('admin','warden'), register);
router.get('/me', protect, me);
export default router;
