// server/src/modules/dashboard/dashboard.routes.ts
import { Router } from 'express';
import { getSummary, getOverdueReturns, getRecentActivity } from './dashboard.controller';
import { authenticateToken } from '../../middleware/auth';

const router = Router();

router.get('/summary', authenticateToken, getSummary);
router.get('/overdue-returns', authenticateToken, getOverdueReturns);
router.get('/recent-activity', authenticateToken, getRecentActivity);

export default router;