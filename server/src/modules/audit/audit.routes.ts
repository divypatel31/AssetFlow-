// server/src/modules/audit/audit.routes.ts
import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { 
  createAuditCycle, 
  logAuditEntry, 
  closeAuditCycle, 
  getAuditCycles, 
  getAuditCycleById 
} from './audit.controller';

const router = Router();

// ==========================================
// Security: Apply authentication globally
// ==========================================
router.use(authenticateToken);

const managementRoles = [Role.ADMIN, Role.ASSET_MANAGER];

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
// View audit cycles
router.get('/', getAuditCycles);
router.get('/:id', getAuditCycleById);

// Admins and Managers create and close audit cycles
router.post('/', requireRoles(managementRoles), createAuditCycle);
router.post('/:id/close', requireRoles(managementRoles), closeAuditCycle);

// Assigned auditors log entries into the active cycle
router.post('/:id/entries', logAuditEntry);

export default router;