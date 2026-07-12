// server/src/modules/org/org.controller.ts
import { Request, Response } from 'express';
import prisma from '../db';
import { Role } from '@prisma/client';

export const createDepartment = async (req: Request, res: Response) => {
  try {
    const { name, parentId } = req.body;
    const department = await prisma.department.create({
      data: { name, parentId }
    });
    res.status(201).json({ message: 'Department created successfully', department });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create department' });
  }
};

export const getDepartments = async (req: Request, res: Response) => {
  try {
    const departments = await prisma.department.findMany({
      include: { _count: { select: { employees: true, assets: true } } }
    });
    res.status(200).json(departments);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch departments' });
  }
};

export const promoteEmployee = async (req: Request, res: Response) => {
  try {
    const { employeeId, newRole, departmentId } = req.body;
    
    // Validate role
    if (!['ASSET_MANAGER', 'DEPARTMENT_HEAD', 'ADMIN'].includes(newRole)) {
       return res.status(400).json({ error: 'Invalid role assignment' });
    }

    const updatedEmployee = await prisma.employee.update({
      where: { id: employeeId },
      data: { 
        role: newRole as Role,
        departmentId: departmentId || undefined
      }
    });

    res.status(200).json({ message: 'Employee promoted successfully', updatedEmployee });
  } catch (error) {
    res.status(500).json({ error: 'Failed to promote employee' });
  }
};

export const getEmployeeDirectory = async (req: Request, res: Response) => {
  try {
    const employees = await prisma.employee.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        department: { select: { name: true } }
      }
    });
    res.status(200).json(employees);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch directory' });
  }
};