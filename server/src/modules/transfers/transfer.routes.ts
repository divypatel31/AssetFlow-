// server/src/modules/transfers/transfer.routes.ts
import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { 
  requestTransfer, 
  approveTransfer, 
  rejectTransfer, 
  getTransfers 
} from './transfer.controller';

const router = Router();

// ==========================================
// Security: Apply authentication globally
// ==========================================
router.use(authenticateToken);

const managementRoles = [Role.ADMIN, Role.ASSET_MANAGER, Role.DEPARTMENT_HEAD];

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
// Any authenticated employee can view transfers and request a transfer
router.get('/', getTransfers);
router.post('/', requestTransfer);

// Only Admins, Managers, and Dept Heads can approve or reject transfers
router.post('/:id/approve', requireRoles(managementRoles), approveTransfer);
router.post('/:id/reject', requireRoles(managementRoles), rejectTransfer);

export default router;