// server/src/modules/assets/asset.routes.ts
import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import { 
  registerAsset, 
  getAssets, 
  getAssetById, 
  updateAsset, 
  disposeAsset 
} from './asset.controller';

const router = Router();

// Apply authentication to ALL routes in this module
router.use(authenticateToken);

// ---------------------------------------------------------------------------
// Read Routes (Accessible to all authenticated employees)
// ---------------------------------------------------------------------------
router.get('/', getAssets);
router.get('/:id', getAssetById);

// ---------------------------------------------------------------------------
// Write Routes (Restricted to Admins and Asset Managers)
// ---------------------------------------------------------------------------
const managementRoles = [Role.ADMIN, Role.ASSET_MANAGER];

router.post('/', requireRoles(managementRoles), registerAsset);
router.put('/:id', requireRoles(managementRoles), updateAsset);
router.patch('/:id/dispose', requireRoles(managementRoles), disposeAsset);

export default router;