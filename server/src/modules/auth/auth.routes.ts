// server/src/modules/auth/auth.routes.ts
import { Router } from 'express';
import { signup, login } from './auth.controller';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);

export default router;