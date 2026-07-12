// server/src/modules/maintenance/maintenance.routes.ts
import { Router } from 'express';
import { raiseRequest, approveRequest, resolveRequest } from './maintenance.controller';
import { authenticateToken, requireRoles } from '../../middleware/auth';

const router = Router();

// Any employee can raise a maintenance issue
router.post('/raise', authenticateToken, raiseRequest);

// Only Asset Managers can approve requests (which flips the asset status)
router.post('/:id/approve', authenticateToken, requireRoles(['ASSET_MANAGER']), approveRequest);

// Asset Managers mark it resolved once the technician finishes
router.post('/:id/resolve', authenticateToken, requireRoles(['ASSET_MANAGER']), resolveRequest);

export default router;