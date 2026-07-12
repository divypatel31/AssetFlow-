// server/src/modules/org/org.controller.ts
import { Request, Response } from 'express';
import prisma from '../db';
import { Role } from '@prisma/client';

// Roles assignable through this screen's role-change dropdown. ADMIN is
// deliberately excluded — granting admin is a separate, higher-friction flow
// and should never be reachable from a generic "change role" control.
const ASSIGNABLE_ROLES: Role[] = ['EMPLOYEE', 'DEPARTMENT_HEAD', 'ASSET_MANAGER'] as Role[];

// NOTE: Department has no `isActive` column yet in the schema shared so far.
// This file assumes a migration adds `isActive Boolean @default(true)` to
// Department (mirroring Employee.isActive). Flagging it explicitly rather
// than silently depending on a field that may not exist yet.

// ---------------------------------------------------------------------------
// Departments
// ---------------------------------------------------------------------------

export const createDepartment = async (req: Request, res: Response) => {
  try {
    const { name, parentId } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Department name is required' });
    }

    if (parentId) {
      const parent = await prisma.department.findUnique({ where: { id: parentId } });
      if (!parent) {
        return res.status(400).json({ error: 'Parent department does not exist' });
      }
    }

    const department = await prisma.department.create({
      data: { name: name.trim(), parentId: parentId || null },
    });
    res.status(201).json({ message: 'Department created successfully', department });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create department' });
  }
};

export const updateDepartment = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { name, parentId } = req.body;

    if (parentId === id) {
      return res.status(400).json({ error: 'A department cannot be its own parent' });
    }

    const department = await prisma.department.update({
      where: { id },
      data: {
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(parentId !== undefined ? { parentId: parentId || null } : {}),
      },
    });
    res.status(200).json({ message: 'Department updated successfully', department });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update department' });
  }
};

export const setDepartmentStatus = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ error: 'isActive must be a boolean' });
    }

    const department = await prisma.department.update({
      where: { id },
      data: { isActive },
    });

    res.status(200).json({
      message: isActive ? 'Department reactivated' : 'Department deactivated',
      department,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update department status' });
  }
};

export const getDepartments = async (req: Request, res: Response) => {
  try {
    const departments = await prisma.department.findMany({
      include: {
        _count: { select: { employees: true, assets: true } },
      },
    });

    // Department Head isn't a stored column — it's derived as the employee
    // in that department carrying the DEPARTMENT_HEAD role. If more than one
    // employee in a department somehow holds that role, we surface the first
    // and that's a data-integrity signal worth alerting on separately.
    const heads = await prisma.employee.findMany({
      where: { role: 'DEPARTMENT_HEAD' as Role },
      select: { id: true, name: true, departmentId: true },
    });
    const headByDept = new Map(heads.map((h) => [h.departmentId, h]));

    const result = departments.map((d) => ({
      id: d.id,
      name: d.name,
      parentId: d.parentId,
      isActive: d.isActive,
      employeeCount: d._count.employees,
      assetCount: d._count.assets,
      departmentHead: headByDept.get(d.id) ?? null,
    }));

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch departments' });
  }
};

// ---------------------------------------------------------------------------
// Asset categories
// ---------------------------------------------------------------------------

export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name, warrantyMonths } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Category name is required' });
    }

    const category = await prisma.assetCategory.create({
      data: {
        name: name.trim(),
        warrantyPeriod: warrantyMonths === undefined || warrantyMonths === null || warrantyMonths === ''
          ? null
          : Number(warrantyMonths),
      },
    });
    res.status(201).json({ message: 'Category created successfully', category });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create category' });
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { name, warrantyMonths } = req.body;

    const category = await prisma.assetCategory.update({
      where: { id },
      data: {
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(warrantyMonths !== undefined
          ? { warrantyPeriod: warrantyMonths === null || warrantyMonths === '' ? null : Number(warrantyMonths) }
          : {}),
      },
    });
    res.status(200).json({ message: 'Category updated successfully', category });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update category' });
  }
};

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.assetCategory.findMany({
      include: { _count: { select: { assets: true } } },
    });
    res.status(200).json(
      categories.map((c) => ({
        id: c.id,
        name: c.name,
        warrantyMonths: c.warrantyPeriod,
        assetCount: c._count.assets,
      }))
    );
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);

    const assetCount = await prisma.asset.count({ where: { categoryId: id } });
    if (assetCount > 0) {
      return res.status(409).json({
        error: `Cannot delete this category — ${assetCount} asset${assetCount === 1 ? '' : 's'} still reference it.`,
        assetCount,
      });
    }

    await prisma.assetCategory.delete({ where: { id } });
    res.status(200).json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete category' });
  }
};

// ---------------------------------------------------------------------------
// Employees
// ---------------------------------------------------------------------------

export const getEmployeeDirectory = async (req: Request, res: Response) => {
  try {
    const { search, departmentId, role, status } = req.query;

    const where: Record<string, unknown> = {};

    if (departmentId && typeof departmentId === 'string') {
      where.departmentId = departmentId;
    }
    if (role && typeof role === 'string') {
      where.role = role;
    }
    if (status === 'Active') {
      where.isActive = true;
    } else if (status === 'Inactive') {
      where.isActive = false;
    }
    if (search && typeof search === 'string' && search.trim()) {
      where.OR = [
        { name: { contains: search.trim(), mode: 'insensitive' } },
        { email: { contains: search.trim(), mode: 'insensitive' } },
      ];
    }

    const employees = await prisma.employee.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        departmentId: true,
        department: { select: { name: true } },
      },
      orderBy: { name: 'asc' },
    });

    res.status(200).json(employees);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch directory' });
  }
};

// Renamed from `promoteEmployee`: this endpoint now also demotes (back to
// EMPLOYEE), so "promote" was no longer an accurate name. Kept as a named
// export change — update the route below and the frontend call site together.
export const updateEmployeeRole = async (req: Request, res: Response) => {
  try {
    const { employeeId, newRole, departmentId } = req.body;

    if (!ASSIGNABLE_ROLES.includes(newRole)) {
      return res.status(400).json({
        error: 'Invalid role assignment. Admin cannot be granted from this endpoint.',
      });
    }

    const updatedEmployee = await prisma.employee.update({
      where: { id: employeeId },
      data: {
        role: newRole as Role,
        departmentId: departmentId || undefined,
      },
    });

    res.status(200).json({ message: 'Employee role updated successfully', updatedEmployee });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update employee role' });
  }
};

export const setEmployeeStatus = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ error: 'isActive must be a boolean' });
    }

    const employee = await prisma.employee.update({
      where: { id },
      data: { isActive },
    });

    res.status(200).json({
      message: isActive ? 'Employee reactivated' : 'Employee deactivated',
      employee,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update employee status' });
  }
};