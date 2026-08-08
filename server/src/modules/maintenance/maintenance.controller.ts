// server/src/modules/maintenance/maintenance.controller.ts
import { Response } from 'express';
import { prisma }from '../db';
import { MaintenanceStatus, AssetStatus, MaintenancePriority, Role } from '@prisma/client';
import { AuthenticatedRequest } from '../../middleware/auth';

// ---------------------------------------------------------------------------
// Read / Fetch Maintenance Requests
// ---------------------------------------------------------------------------
export const getMaintenanceRequests = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const filter: any = {};

    // Role-based scoping: Employees only see their own requests.
    // Admins and Asset Managers see the entire Kanban board.
    if (user.role === Role.EMPLOYEE) {
      filter.employeeId = user.id;
    } else if (user.role === Role.DEPARTMENT_HEAD) {
      filter.asset = { departmentId: user.departmentId };
    }

    const requests = await prisma.maintenanceRequest.findMany({
      where: filter,
      include: {
        asset: { select: { id: true, name: true, assetTag: true, location: true } },
        employee: { select: { id: true, name: true, email: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json(requests);
  } catch (error) {
    console.error('Error fetching maintenance requests:', error);
    res.status(500).json({ error: 'Failed to fetch maintenance requests' });
  }
};

// ---------------------------------------------------------------------------
// Create / Raise Request
// ---------------------------------------------------------------------------
export const raiseRequest = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { assetId, description, priority } = req.body;
    const employeeId = req.user?.id;

    if (!employeeId) return res.status(401).json({ error: 'Unauthorized' });

    // Ensure the asset exists
    const asset = await prisma.asset.findUnique({ where: { id: assetId } });
    if (!asset) return res.status(404).json({ error: 'Asset not found' });

    const maintenanceRequest = await prisma.maintenanceRequest.create({
      data: {
        assetId,
        employeeId,
        description,
        priority: priority as MaintenancePriority || MaintenancePriority.MEDIUM,
        status: MaintenanceStatus.PENDING,
      }
    });

    res.status(201).json({ message: 'Maintenance request raised successfully', maintenanceRequest });
  } catch (error) {
    console.error('Error raising maintenance request:', error);
    res.status(500).json({ error: 'Failed to raise maintenance request' });
  }
};

// ---------------------------------------------------------------------------
// Update / Approve Request
// ---------------------------------------------------------------------------
export const approveRequest = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const requestId = req.params.id as string;

    const maintenanceRequest = await prisma.maintenanceRequest.findUnique({ 
      where: { id: requestId } 
    });

    if (!maintenanceRequest || maintenanceRequest.status !== MaintenanceStatus.PENDING) {
      return res.status(400).json({ error: 'Invalid or already processed maintenance request' });
    }

    // Transaction: Approve the request AND lock the asset's status to UNDER_MAINTENANCE
    const [approvedRequest] = await prisma.$transaction([
      prisma.maintenanceRequest.update({
        where: { id: requestId },
        data: { status: MaintenanceStatus.APPROVED }
      }),
      prisma.asset.update({
        where: { id: maintenanceRequest.assetId },
        data: { status: AssetStatus.UNDER_MAINTENANCE }
      })
    ]);

    res.status(200).json({ message: 'Request approved. Asset is now under maintenance.', approvedRequest });
  } catch (error) {
    console.error('Error approving maintenance request:', error);
    res.status(500).json({ error: 'Failed to approve maintenance request' });
  }
};

// ---------------------------------------------------------------------------
// Update / Reject Request
// ---------------------------------------------------------------------------
export const rejectRequest = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const requestId = req.params.id as string;

    const maintenanceRequest = await prisma.maintenanceRequest.update({
      where: { id: requestId },
      data: { status: MaintenanceStatus.REJECTED }
    });

    res.status(200).json({ message: 'Maintenance request rejected.', maintenanceRequest });
  } catch (error) {
    console.error('Error rejecting maintenance request:', error);
    res.status(500).json({ error: 'Failed to reject maintenance request' });
  }
};

// ---------------------------------------------------------------------------
// Update / Resolve Request
// ---------------------------------------------------------------------------
export const resolveRequest = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const requestId = req.params.id as string;

    const maintenanceRequest = await prisma.maintenanceRequest.findUnique({ 
      where: { id: requestId } 
    });

    if (!maintenanceRequest) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Transaction: Mark request as resolved AND release the asset back to AVAILABLE
    const [resolvedRequest] = await prisma.$transaction([
      prisma.maintenanceRequest.update({
        where: { id: requestId },
        data: { status: MaintenanceStatus.RESOLVED }
      }),
      prisma.asset.update({
        where: { id: maintenanceRequest.assetId },
        data: { status: AssetStatus.AVAILABLE }
      })
    ]);

    res.status(200).json({ message: 'Maintenance resolved. Asset is available again.', resolvedRequest });
  } catch (error) {
    console.error('Error resolving maintenance:', error);
    res.status(500).json({ error: 'Failed to resolve maintenance' });
  }
};