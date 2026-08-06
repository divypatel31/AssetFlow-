// server/src/modules/maintenance/maintenance.routes.ts
import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { 
  raiseRequest, 
  approveRequest, 
  rejectRequest,
  resolveRequest, 
  getMaintenanceRequests
} from './maintenance.controller';

const router = Router();

// ==========================================
// Security: Apply authentication globally
// ==========================================
router.use(authenticateToken);

const managementRoles = [Role.ADMIN, Role.ASSET_MANAGER];

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
// Any authenticated employee can view and raise a maintenance issue
router.get('/', getMaintenanceRequests);
router.post('/', raiseRequest);

// Only Admins and Asset Managers can approve/reject/resolve requests
router.post('/:id/approve', requireRoles(managementRoles), approveRequest);
router.post('/:id/reject', requireRoles(managementRoles), rejectRequest);
router.post('/:id/resolve', requireRoles(managementRoles), resolveRequest);

export default router;