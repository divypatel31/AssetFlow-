// server/src/modules/auth/auth.routes.ts
import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { signup, login, logout, me, forgotPassword } from './auth.controller';
import { loginLimiter } from '../../middleware/rateLimiter';

const router = Router();

// ---------------------------------------------------------------------------
// Public Routes
// ---------------------------------------------------------------------------
router.post('/signup', signup);

// 🚨 FIX: Applied the rate limiter and removed the duplicate route
router.post('/login', loginLimiter, login);

router.post('/forgot-password', forgotPassword);

// 🚨 NEW: Added the logout route to destroy the cookie
router.post('/logout', logout);

// ---------------------------------------------------------------------------
// Protected Routes
// ---------------------------------------------------------------------------
// Used by the frontend app shell to verify the user's cookie on reload
router.get('/me', authenticate, me);

export default router;