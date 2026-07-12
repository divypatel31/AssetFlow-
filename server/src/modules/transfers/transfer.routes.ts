// server/src/modules/transfers/transfer.routes.ts
import { Router } from 'express';
import { requestTransfer, approveTransfer } from './transfer.controller';
import { authenticateToken, requireRoles } from '../../middleware/auth';

const router = Router();

// Any authenticated employee can request a transfer
router.post('/request', authenticateToken, requestTransfer);

// Only Managers and Dept Heads can approve transfers
router.post('/:id/approve', authenticateToken, requireRoles(['ASSET_MANAGER', 'DEPARTMENT_HEAD']), approveTransfer);

export default router;