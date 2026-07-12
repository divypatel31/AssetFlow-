// server/src/modules/assets/asset.routes.ts
import { Router } from 'express';
import { registerAsset, getAssets, getAssetById } from './asset.controller';
import { authenticateToken, requireRoles } from '../../middleware/auth';

const router = Router();

// Only Admins and Asset Managers can register assets
router.post('/', authenticateToken, requireRoles(['ADMIN', 'ASSET_MANAGER']), registerAsset);

// Any authenticated user can view the directory
router.get('/', authenticateToken, getAssets);
router.get('/:id', authenticateToken, getAssetById);

export default router;