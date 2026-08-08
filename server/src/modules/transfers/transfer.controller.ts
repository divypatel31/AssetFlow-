// server/src/modules/transfers/transfer.controller.ts
import { Response } from 'express';
import { prisma } from '../db';
import { TransferStatus, Role } from '@prisma/client';
import { AuthenticatedRequest } from '../../middleware/auth';

// ---------------------------------------------------------------------------
// Read / Fetch Transfers
// ---------------------------------------------------------------------------
export const getTransfers = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const filter: any = {};

    // Role-based scoping: Employees see transfers related to their own allocations.
    if (user.role === Role.EMPLOYEE) {
      filter.allocation = { employeeId: user.id };
    } else if (user.role === Role.DEPARTMENT_HEAD) {
      filter.allocation = { asset: { departmentId: user.departmentId } };
    }

    const transfers = await prisma.transferRequest.findMany({
      where: filter,
      include: {
        allocation: {
          include: {
            asset: { select: { id: true, name: true, assetTag: true } },
            employee: { select: { id: true, name: true, email: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json(transfers);
  } catch (error) {
    console.error('Error fetching transfers:', error);
    res.status(500).json({ error: 'Failed to fetch transfers' });
  }
};

// ---------------------------------------------------------------------------
// Create / Request Transfer
// ---------------------------------------------------------------------------
export const requestTransfer = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { allocationId } = req.body;
    
    if (!allocationId) {
      return res.status(400).json({ error: 'Allocation ID is required' });
    }

    // Verify the allocation exists and is active (not returned)
    const currentAllocation = await prisma.allocationRecord.findUnique({
      where: { id: allocationId }
    });

    if (!currentAllocation || currentAllocation.returnedAt) {
      return res.status(400).json({ error: 'Valid active allocation not found for this asset.' });
    }

    // Check if there is already a pending transfer for this allocation
    const existingTransfer = await prisma.transferRequest.findFirst({
      where: { allocationId, status: TransferStatus.REQUESTED }
    });

    if (existingTransfer) {
      return res.status(409).json({ error: 'A transfer request is already pending for this allocation.' });
    }

    // Create the pending transfer request
    const transfer = await prisma.transferRequest.create({
      data: {
        allocationId,
        status: TransferStatus.REQUESTED,
      }
    });

    res.status(201).json({ message: 'Transfer requested successfully', transfer });
  } catch (error) {
    console.error('Error requesting transfer:', error);
    res.status(500).json({ error: 'Failed to request transfer' });
  }
};

// ---------------------------------------------------------------------------
// Update / Approve Transfer
// ---------------------------------------------------------------------------
export const approveTransfer = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const transferId = req.params.id as string;
    const { newEmployeeId, expectedReturnDate } = req.body; // The person getting the asset

    if (!newEmployeeId) {
      return res.status(400).json({ error: 'New Employee ID is required to approve a transfer.' });
    }

    const transfer = await prisma.transferRequest.findUnique({
      where: { id: transferId },
      include: { allocation: true }
    });

    if (!transfer || transfer.status !== TransferStatus.REQUESTED) {
      return res.status(400).json({ error: 'Invalid or already processed transfer request.' });
    }

    // Transaction: Approve transfer, end old allocation, create new allocation
    const [approvedTransfer, endedAllocation, newAllocation] = await prisma.$transaction([
      prisma.transferRequest.update({
        where: { id: transferId },
        data: { status: TransferStatus.APPROVED }
      }),
      prisma.allocationRecord.update({
        where: { id: transfer.allocationId },
        data: { returnedAt: new Date(), checkInNotes: 'Transferred to new user' }
      }),
      prisma.allocationRecord.create({
        data: {
          assetId: transfer.allocation.assetId,
          employeeId: newEmployeeId,
          expectedReturnDate: expectedReturnDate ? new Date(expectedReturnDate) : null,
        }
      })
    ]);

    res.status(200).json({ 
      message: 'Transfer approved and asset re-allocated', 
      newAllocation 
    });
  } catch (error) {
    console.error('Error approving transfer:', error);
    res.status(500).json({ error: 'Failed to approve transfer' });
  }
};

// ---------------------------------------------------------------------------
// Update / Reject Transfer
// ---------------------------------------------------------------------------
export const rejectTransfer = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const transferId = req.params.id as string;

    const transfer = await prisma.transferRequest.findUnique({
      where: { id: transferId }
    });

    if (!transfer || transfer.status !== TransferStatus.REQUESTED) {
      return res.status(400).json({ error: 'Invalid or already processed transfer request.' });
    }

    const rejectedTransfer = await prisma.transferRequest.update({
      where: { id: transferId },
      data: { status: TransferStatus.REJECTED }
    });

    res.status(200).json({ message: 'Transfer request rejected.', rejectedTransfer });
  } catch (error) {
    console.error('Error rejecting transfer:', error);
    res.status(500).json({ error: 'Failed to reject transfer' });
  }
};