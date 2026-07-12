// server/src/modules/auth/auth.routes.ts
import { Router } from 'express';
import { signup, login, me, forgotPassword } from './auth.controller';
import { authenticateToken } from '../../middleware/auth';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.get('/me', authenticateToken, me); // NEW: protected route for session validation

export default router;