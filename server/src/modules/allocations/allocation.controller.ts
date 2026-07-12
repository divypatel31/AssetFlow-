// server/src/modules/allocations/allocation.controller.ts
import { Request, Response } from 'express';
import prisma from '../db';
import { AssetStatus } from '@prisma/client';
import { AuthenticatedRequest } from '../../middleware/auth';

export const allocateAsset = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { assetId, employeeId, expectedReturnDate } = req.body;

    // 1. Check if the asset is currently available
    const asset = await prisma.asset.findUnique({ where: { id: assetId } });
    
    if (!asset) {
      return res.status(404).json({ error: 'Asset not found' });
    }

    if (asset.status !== AssetStatus.AVAILABLE) {
      // Conflict Rule Enforcement: Block double-allocation
      return res.status(409).json({ 
        error: 'Conflict: Asset is currently held by someone else.',
        requiresTransfer: true 
      });
    }

    // 2. Perform a database transaction to ensure data integrity
    const [allocation, updatedAsset] = await prisma.$transaction([
      prisma.allocationRecord.create({
        data: {
          assetId,
          employeeId,
          expectedReturnDate: expectedReturnDate ? new Date(expectedReturnDate) : null,
        }
      }),
      prisma.asset.update({
        where: { id: assetId },
        data: { status: AssetStatus.ALLOCATED }
      })
    ]);

    res.status(201).json({ message: 'Asset allocated successfully', allocation });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to allocate asset' });
  }
};

export const returnAsset = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const allocationId = req.params.id as string;
    const { checkInNotes } = req.body;

    const allocation = await prisma.allocationRecord.findUnique({ where: { id: allocationId } });
    if (!allocation) return res.status(404).json({ error: 'Allocation record not found' });

    // Mark returned and revert asset status to Available
    await prisma.$transaction([
      prisma.allocationRecord.update({
        where: { id: allocationId },
        data: { 
          returnedAt: new Date(),
          checkInNotes 
        }
      }),
      prisma.asset.update({
        where: { id: allocation.assetId },
        data: { status: AssetStatus.AVAILABLE }
      })
    ]);

    res.status(200).json({ message: 'Asset returned successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process return' });
  }
};