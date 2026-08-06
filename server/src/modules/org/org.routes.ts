// server/src/modules/org/org.routes.ts
import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticateToken, requireRoles } from '../../middleware/auth';
import {
  createDepartment,
  updateDepartment,
  setDepartmentStatus,
  getDepartments,
  createCategory,
  updateCategory,
  getCategories,
  deleteCategory,
  getEmployeeDirectory,
  updateEmployeeRole,
  setEmployeeStatus,
} from './org.controller';

const router = Router();

// ==========================================
// Security: All Org routes require a valid JWT
// ==========================================
router.use(authenticateToken);

// ---------------------------------------------------------------------------
// Departments
// ---------------------------------------------------------------------------
// Viewing departments is open to most management roles
router.get('/departments', requireRoles([Role.ADMIN, Role.ASSET_MANAGER, Role.DEPARTMENT_HEAD]), getDepartments);

// Creating/Editing departments is strictly Admin-only
router.post('/departments', requireRoles([Role.ADMIN]), createDepartment);
router.put('/departments/:id', requireRoles([Role.ADMIN]), updateDepartment);
router.patch('/departments/:id/status', requireRoles([Role.ADMIN]), setDepartmentStatus);

// ---------------------------------------------------------------------------
// Asset Categories
// ---------------------------------------------------------------------------
// Viewing categories is needed for Asset Managers and Admins
router.get('/categories', requireRoles([Role.ADMIN, Role.ASSET_MANAGER]), getCategories);

// Managing categories is restricted
router.post('/categories', requireRoles([Role.ADMIN, Role.ASSET_MANAGER]), createCategory);
router.put('/categories/:id', requireRoles([Role.ADMIN, Role.ASSET_MANAGER]), updateCategory);
router.delete('/categories/:id', requireRoles([Role.ADMIN]), deleteCategory); // Only Admin can delete

// ---------------------------------------------------------------------------
// Employees
// ---------------------------------------------------------------------------
// Viewing the directory
router.get('/employees', requireRoles([Role.ADMIN, Role.DEPARTMENT_HEAD, Role.ASSET_MANAGER]), getEmployeeDirectory);

// Modifying roles and access (Admin strictly)
router.put('/employees/role', requireRoles([Role.ADMIN]), updateEmployeeRole);
router.patch('/employees/:id/status', requireRoles([Role.ADMIN]), setEmployeeStatus);

export default router;