// server/src/modules/auth/auth.routes.ts
import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth';
import { signup, login, me, forgotPassword } from './auth.controller';

const router = Router();

// ---------------------------------------------------------------------------
// Public Routes
// ---------------------------------------------------------------------------
router.post('/signup', signup);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);

// ---------------------------------------------------------------------------
// Protected Routes
// ---------------------------------------------------------------------------
// Used by the frontend app shell to verify the user's token on reload
router.get('/me', authenticateToken, me);

export default router;