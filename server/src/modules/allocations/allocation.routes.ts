// server/src/modules/allocations/allocation.routes.ts
import { Router } from 'express';
import { allocateAsset, returnAsset } from './allocation.controller';
import { authenticateToken, requireRoles } from '../../middleware/auth';

const router = Router();

// Only Managers and Dept Heads can allocate or process returns
router.post('/', authenticateToken, requireRoles(['ASSET_MANAGER', 'DEPARTMENT_HEAD']), allocateAsset);
router.post('/:id/return', authenticateToken, requireRoles(['ASSET_MANAGER', 'DEPARTMENT_HEAD']), returnAsset);

export default router;