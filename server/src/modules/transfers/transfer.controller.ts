// server/src/modules/transfers/transfer.controller.ts
import { Response } from 'express';
import prisma from '../db';
import { TransferStatus, AssetStatus } from '@prisma/client';
import { AuthenticatedRequest } from '../../middleware/auth';

export const requestTransfer = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { allocationId } = req.body;
    const employeeId = req.user?.id;

    // Verify the allocation exists and is active
    const currentAllocation = await prisma.allocationRecord.findUnique({
      where: { id: allocationId }
    });

    if (!currentAllocation || currentAllocation.returnedAt) {
      return res.status(400).json({ error: 'Valid active allocation not found for this asset.' });
    }

    // Create the pending transfer request
    const transfer = await prisma.transferRequest.create({
      data: {
        allocationId,
        status: TransferStatus.REQUESTED,
        // In a full build, you might also track the requesting employee ID on the Transfer model, 
        // but we will keep it lean per the schema!
      }
    });

    res.status(201).json({ message: 'Transfer requested successfully', transfer });
  } catch (error) {
    res.status(500).json({ error: 'Failed to request transfer' });
  }
};

export const approveTransfer = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const transferId = req.params.id as string;
    const { newEmployeeId } = req.body; // The person getting the asset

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
          expectedReturnDate: null, // Can be provided in req.body if needed
        }
      })
    ]);

    res.status(200).json({ 
      message: 'Transfer approved and asset re-allocated', 
      newAllocation 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to approve transfer' });
  }
};