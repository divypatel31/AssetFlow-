// server/src/modules/org/org.routes.ts
import { Router } from 'express';
import { createDepartment, getDepartments, promoteEmployee, getEmployeeDirectory } from './org.controller';
import { authenticateToken, requireRoles } from '../../middleware/auth';

const router = Router();

// Lock ALL routes in this file to ADMIN only
router.use(authenticateToken, requireRoles(['ADMIN']));

router.post('/departments', createDepartment);
router.get('/departments', getDepartments);

router.post('/employees/promote', promoteEmployee);
router.get('/employees', getEmployeeDirectory);

export default router;