// server/src/modules/audit/audit.controller.ts
import { Response } from 'express';
import prisma from '../db';
import { AuditStatus, AuditCondition, AssetStatus } from '@prisma/client';
import { AuthenticatedRequest } from '../../middleware/auth';

export const createAuditCycle = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, startDate, endDate, scopeDepartment, scopeLocation, auditorIds } = req.body;

    const auditCycle = await prisma.auditCycle.create({
      data: {
        name,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        scopeDepartment,
        scopeLocation,
        status: AuditStatus.IN_PROGRESS,
        auditors: {
          create: auditorIds.map((id: string) => ({ auditorId: id }))
        }
      },
      include: { auditors: true }
    });

    res.status(201).json({ message: 'Audit cycle started successfully', auditCycle });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create audit cycle' });
  }
};

export const logAuditEntry = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const cycleId = req.params.id as string;
    const { assetId, condition, notes } = req.body;
    const auditorId = req.user?.id;

    // Verify auditor is assigned to this cycle
    const assignment = await prisma.auditAssignment.findUnique({
      where: { auditCycleId_auditorId: { auditCycleId: cycleId, auditorId: auditorId! } }
    });

    if (!assignment && req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'You are not assigned to this audit cycle' });
    }

    // Transaction: Log the entry and auto-generate a discrepancy report if needed
    const transactionTasks: any[] = [
      prisma.auditEntry.create({
        data: { auditCycleId: cycleId, assetId, condition }
      })
    ];

    if (condition !== AuditCondition.VERIFIED) {
      transactionTasks.push(
        prisma.discrepancyReport.create({
          data: {
            auditCycleId: cycleId,
            assetId,
            description: notes || `Asset marked as ${condition} during audit.`,
          }
        })
      );
    }

    const results = await prisma.$transaction(transactionTasks);

    res.status(201).json({ message: 'Audit entry logged', entry: results[0] });
  } catch (error) {
    res.status(500).json({ error: 'Failed to log audit entry' });
  }
};

export const closeAuditCycle = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const cycleId = req.params.id as string;

    // Find all missing assets in this cycle
    const missingEntries = await prisma.auditEntry.findMany({
      where: { auditCycleId: cycleId, condition: AuditCondition.MISSING }
    });

    const missingAssetIds = missingEntries.map(entry => entry.assetId);

    // Transaction: Close cycle and automatically update missing assets to LOST status
    const [closedCycle, updatedAssets] = await prisma.$transaction([
      prisma.auditCycle.update({
        where: { id: cycleId },
        data: { status: AuditStatus.COMPLETED }
      }),
      prisma.asset.updateMany({
        where: { id: { in: missingAssetIds } },
        data: { status: AssetStatus.LOST }
      })
    ]);

    res.status(200).json({ 
      message: 'Audit cycle closed successfully. Missing items flagged as LOST.', 
      closedCycle 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to close audit cycle' });
  }
};