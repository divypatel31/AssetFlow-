// server/src/modules/audit/audit.routes.ts
import { Router } from 'express';
import { createAuditCycle, logAuditEntry, closeAuditCycle } from './audit.controller';
import { authenticateToken, requireRoles } from '../../middleware/auth';

const router = Router();

// Admins and Managers create and close audit cycles
router.post('/', authenticateToken, requireRoles(['ADMIN', 'ASSET_MANAGER']), createAuditCycle);
router.post('/:id/close', authenticateToken, requireRoles(['ADMIN', 'ASSET_MANAGER']), closeAuditCycle);

// Assigned auditors log entries into the active cycle
router.post('/:id/entries', authenticateToken, logAuditEntry);

export default router;