// server/src/modules/org/org.routes.ts
import { Router } from 'express';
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
import { authenticateToken, requireRoles } from '../../middleware/auth';

const router = Router();

// Lock ALL routes in this file to ADMIN only
router.use(authenticateToken, requireRoles(['ADMIN']));

// Departments
router.post('/departments', createDepartment);
router.get('/departments', getDepartments);
router.patch('/departments/:id', updateDepartment);
router.patch('/departments/:id/status', setDepartmentStatus);

// Asset categories
router.post('/categories', createCategory);
router.get('/categories', getCategories);
router.patch('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// Employees
router.get('/employees', getEmployeeDirectory);
// NOTE: was POST /employees/promote — renamed since this endpoint now also
// demotes. Update any existing frontend/API-doc references.
router.post('/employees/role', updateEmployeeRole);
router.patch('/employees/:id/status', setEmployeeStatus);

export default router;