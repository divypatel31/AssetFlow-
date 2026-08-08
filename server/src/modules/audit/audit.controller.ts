// server/src/modules/audit/audit.controller.ts
import { Response } from 'express';
import { prisma } from '../db';
import { AuditStatus, AuditCondition, AssetStatus, Role } from '@prisma/client';
import { AuthenticatedRequest } from '../../middleware/auth';

// ---------------------------------------------------------------------------
// Read / Fetch Audits
// ---------------------------------------------------------------------------
export const getAuditCycles = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const cycles = await prisma.auditCycle.findMany({
      include: {
        _count: { select: { auditEntries: true, discrepancies: true } },
        auditors: { include: { auditor: { select: { name: true, email: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json(cycles);
  } catch (error) {
    console.error('Error fetching audit cycles:', error);
    res.status(500).json({ error: 'Failed to fetch audit cycles' });
  }
};

export const getAuditCycleById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    
    const cycle = await prisma.auditCycle.findUnique({
      where: { id },
      include: {
        auditors: { include: { auditor: { select: { name: true } } } },
        auditEntries: { include: { asset: true }, orderBy: { verifiedAt: 'desc' } },
        discrepancies: { include: { asset: true }, orderBy: { createdAt: 'desc' } }
      }
    });

    if (!cycle) return res.status(404).json({ error: 'Audit cycle not found' });

    res.status(200).json(cycle);
  } catch (error) {
    console.error('Error fetching audit details:', error);
    res.status(500).json({ error: 'Failed to fetch audit details' });
  }
};

// ---------------------------------------------------------------------------
// Create Audit Cycle
// ---------------------------------------------------------------------------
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
    console.error('Error creating audit cycle:', error);
    res.status(500).json({ error: 'Failed to create audit cycle' });
  }
};

// ---------------------------------------------------------------------------
// Log Audit Entry
// ---------------------------------------------------------------------------
export const logAuditEntry = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const cycleId = req.params.id as string;
    const { assetId, condition, notes } = req.body;
    const auditorId = req.user?.id;

    // Verify auditor is assigned to this cycle
    const assignment = await prisma.auditAssignment.findUnique({
      where: { auditCycleId_auditorId: { auditCycleId: cycleId, auditorId: auditorId! } }
    });

    if (!assignment && req.user?.role !== Role.ADMIN) {
      return res.status(403).json({ error: 'You are not assigned to this audit cycle' });
    }

    // Transaction: Log the entry and auto-generate a discrepancy report if needed
    const transactionTasks: any[] = [
      prisma.auditEntry.create({
        data: { auditCycleId: cycleId, assetId, condition: condition as AuditCondition }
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
    console.error('Error logging audit entry:', error);
    res.status(500).json({ error: 'Failed to log audit entry' });
  }
};

// ---------------------------------------------------------------------------
// Close Audit Cycle
// ---------------------------------------------------------------------------
export const closeAuditCycle = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const cycleId = req.params.id as string;

    // Find all missing assets in this cycle
    const missingEntries = await prisma.auditEntry.findMany({
      where: { auditCycleId: cycleId, condition: AuditCondition.MISSING }
    });

    const missingAssetIds = missingEntries.map(entry => entry.assetId);

    // Transaction: Close cycle and automatically update missing assets to LOST status
    const [closedCycle] = await prisma.$transaction([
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
    console.error('Error closing audit cycle:', error);
    res.status(500).json({ error: 'Failed to close audit cycle' });
  }
};