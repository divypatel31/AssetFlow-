// server/src/modules/maintenance/maintenance.routes.ts
import { Router } from 'express';
import { Role } from '@prisma/client';
import { z } from 'zod'; // 🚨 NEW: Import Zod
import { authenticate, requireRoles } from '../../middleware/auth';
import { validate } from '../../middleware/validate'; // 🚨 NEW: Import the validation middleware

// Import all exports from the controller as a single object
import * as controller from './maintenance.controller';

const router = Router();

// ==========================================
// Safety Check: Catch undefined functions early
// ==========================================
const safe = (fnName: string) => {
  const fn = (controller as any)[fnName];
  if (!fn) {
    throw new Error(`\n🚨 FATAL ERROR: Controller function '${fnName}' is undefined!\n👉 Please check 'maintenance.controller.ts' to ensure it is exported exactly with this name.\n`);
  }
  return fn;
};

// ==========================================
// Security: Payload Validation Schemas
// ==========================================
const raiseRequestSchema = z.object({
  body: z.object({
    assetId: z.string().min(1, "Asset ID is required"),
    description: z.string()
      .min(10, "Description must be at least 10 characters so admins understand the issue.")
      .max(500, "Description cannot exceed 500 characters."),
    // 🚨 FIX: Changed 'invalid_type_error' to 'message' to match your Zod version's types
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], {
      message: "Priority must be LOW, MEDIUM, HIGH, or CRITICAL"
    }).optional()
  })
});

// ==========================================
// Security: Apply authentication globally
// ==========================================
router.use(authenticate);

const managementRoles = [Role.ADMIN, Role.ASSET_MANAGER];

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

// Any authenticated employee can view and raise a maintenance issue
router.get('/', safe('getMaintenanceRequests'));

// 🚨 NEW: Added validate(raiseRequestSchema) as a middleware guard before the controller
router.post('/', validate(raiseRequestSchema), safe('raiseRequest'));

// Only Admins and Asset Managers can approve/reject/resolve requests
router.post('/:id/approve', requireRoles(managementRoles), safe('approveRequest'));
router.post('/:id/reject', requireRoles(managementRoles), safe('rejectRequest'));
router.post('/:id/resolve', requireRoles(managementRoles), safe('resolveRequest'));

export default router;