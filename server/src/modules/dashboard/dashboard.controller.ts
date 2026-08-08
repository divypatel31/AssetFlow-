// server/src/modules/dashboard/dashboard.controller.ts
import { Response } from 'express';
import { prisma } from '../db';
import { AssetStatus, BookingStatus, MaintenanceStatus, TransferStatus } from '@prisma/client';
import { AuthenticatedRequest } from '../../middleware/auth';

// ===========================================================================
// Role-Based Scoping Notes:
// - ADMIN / ASSET_MANAGER  -> org-wide, no filter
// - DEPARTMENT_HEAD        -> scoped to their department (via asset.departmentId)
// - EMPLOYEE               -> scoped to records that belong to them personally
// ===========================================================================

// ---------------------------------------------------------------------------
// Main Dashboard KPI Summary
// ---------------------------------------------------------------------------
export const getSummary = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const now = new Date();
    
    const isOrgWide = user.role === 'ADMIN' || user.role === 'ASSET_MANAGER';
    const isDeptHead = user.role === 'DEPARTMENT_HEAD';
    const isEmployee = user.role === 'EMPLOYEE';

    const assetDeptScope = isDeptHead ? { departmentId: user.departmentId } : {};

    // 1. Assets Available & Allocated
    const [assetsAvailable, assetsAllocated] = await Promise.all([
      isOrgWide || isDeptHead
        ? prisma.asset.count({
            where: { status: AssetStatus.AVAILABLE, ...assetDeptScope },
          })
        : Promise.resolve(null), // Not meaningful for an individual employee
      isEmployee
        ? prisma.allocationRecord.count({
            where: { employeeId: user.id, returnedAt: null },
          })
        : prisma.asset.count({
            where: { status: AssetStatus.ALLOCATED, ...assetDeptScope },
          }),
    ]);

    // 2. Maintenance Today
    const maintenanceToday = await prisma.maintenanceRequest.count({
      where: {
        status: {
          in: [
            MaintenanceStatus.APPROVED,
            MaintenanceStatus.TECHNICIAN_ASSIGNED,
            MaintenanceStatus.IN_PROGRESS,
          ],
        },
        ...(isEmployee ? { employeeId: user.id } : {}),
        ...(isDeptHead ? { asset: { departmentId: user.departmentId } } : {}),
      },
    });

    // 3. Active Bookings
    const activeBookings = await prisma.booking.count({
      where: {
        status: { in: [BookingStatus.UPCOMING, BookingStatus.ONGOING] },
        ...(isEmployee ? { employeeId: user.id } : {}),
        ...(isDeptHead ? { asset: { departmentId: user.departmentId } } : {}),
      },
    });

    // 4. Pending Transfers
    const pendingTransfers = await prisma.transferRequest.count({
      where: {
        status: TransferStatus.REQUESTED,
        ...(isEmployee ? { allocation: { employeeId: user.id } } : {}),
        ...(isDeptHead
          ? { allocation: { asset: { departmentId: user.departmentId } } }
          : {}),
      },
    });

    // 5. Upcoming & Overdue Returns
    const returnScope = {
      returnedAt: null,
      ...(isEmployee ? { employeeId: user.id } : {}),
      ...(isDeptHead ? { asset: { departmentId: user.departmentId } } : {}),
    };

    const [upcomingReturns, overdueReturnsCount] = await Promise.all([
      prisma.allocationRecord.count({
        where: { ...returnScope, expectedReturnDate: { gte: now } },
      }),
      prisma.allocationRecord.count({
        where: { ...returnScope, expectedReturnDate: { lt: now } },
      }),
    ]);

    res.status(200).json({
      assetsAvailable, // Returns null for EMPLOYEE so the frontend can hide this card
      assetsAllocated,
      maintenanceToday,
      activeBookings,
      pendingTransfers,
      upcomingReturns,
      overdueReturnsCount,
    });
  } catch (error) {
    console.error('Error loading dashboard summary:', error);
    res.status(500).json({ error: 'Failed to load dashboard summary' });
  }
};

// ---------------------------------------------------------------------------
// Overdue Returns Alert List
// ---------------------------------------------------------------------------
export const getOverdueReturns = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const isDeptHead = user.role === 'DEPARTMENT_HEAD';
    const isEmployee = user.role === 'EMPLOYEE';

    const overdue = await prisma.allocationRecord.findMany({
      where: {
        returnedAt: null,
        expectedReturnDate: { lt: new Date() },
        ...(isEmployee ? { employeeId: user.id } : {}),
        ...(isDeptHead ? { asset: { departmentId: user.departmentId } } : {}),
      },
      include: { asset: true, employee: true },
      orderBy: { expectedReturnDate: 'asc' },
    });

    const now = Date.now();
    const result = overdue.map((a) => ({
      id: a.id,
      assetName: a.asset.name,
      assetTag: a.asset.assetTag,
      holderName: a.employee.name,
      expectedReturnDate: a.expectedReturnDate,
      daysOverdue: Math.floor(
        (now - new Date(a.expectedReturnDate as Date).getTime()) / (1000 * 60 * 60 * 24)
      ),
    }));

    res.status(200).json(result);
  } catch (error) {
    console.error('Error loading overdue returns:', error);
    res.status(500).json({ error: 'Failed to load overdue returns' });
  }
};

// ---------------------------------------------------------------------------
// Recent Activity Feed
// ---------------------------------------------------------------------------
export const getRecentActivity = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const isEmployee = user.role === 'EMPLOYEE';

    // NOTE: ActivityLog has no departmentId, so DEPARTMENT_HEAD currently sees
    // org-wide activity like ADMIN/ASSET_MANAGER. 
    const logs = await prisma.activityLog.findMany({
      where: isEmployee ? { userId: user.id } : {},
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    res.status(200).json(logs);
  } catch (error) {
    console.error('Error loading recent activity:', error);
    res.status(500).json({ error: 'Failed to load recent activity' });
  }
};