// server/src/modules/dashboard/dashboard.routes.ts
import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth';
import { getSummary, getOverdueReturns, getRecentActivity } from './dashboard.controller';

const router = Router();

// ==========================================
// Security: All Dashboard routes require a valid JWT
// Roles are handled dynamically inside the controller functions
// ==========================================
router.use(authenticateToken);

router.get('/summary', getSummary);
router.get('/overdue-returns', getOverdueReturns);
router.get('/recent-activity', getRecentActivity);

export default router;