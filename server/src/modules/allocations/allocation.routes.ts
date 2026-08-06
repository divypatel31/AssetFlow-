// server/src/modules/allocations/allocation.routes.ts
import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { 
  allocateAsset, 
  returnAsset, 
  getAllocations 
} from './allocation.controller';

const router = Router();

// ==========================================
// Security: Apply authentication globally
// ==========================================
router.use(authenticateToken);

const managementRoles = [Role.ADMIN, Role.ASSET_MANAGER, Role.DEPARTMENT_HEAD];

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
// View all allocations
router.get('/', requireRoles(managementRoles), getAllocations);

// Allocate or return assets
router.post('/', requireRoles(managementRoles), allocateAsset);
router.post('/:id/return', requireRoles(managementRoles), returnAsset);

export default router;