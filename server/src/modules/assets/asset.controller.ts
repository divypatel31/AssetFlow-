// server/src/modules/assets/asset.controller.ts
import { Request, Response } from 'express';
import prisma from '../db';
import { AssetStatus } from '@prisma/client';

export const registerAsset = async (req: Request, res: Response) => {
  try {
    const { serialNumber, name, acquisitionDate, acquisitionCost, condition, location, isShared, categoryId, departmentId } = req.body;

    // Auto-generate Asset Tag (e.g., AF-0001)
    const assetCount = await prisma.asset.count();
    const assetTag = `AF-${String(assetCount + 1).padStart(4, '0')}`;

    const newAsset = await prisma.asset.create({
      data: {
        assetTag,
        serialNumber,
        name,
        acquisitionDate: new Date(acquisitionDate),
        acquisitionCost: parseFloat(acquisitionCost),
        condition,
        location,
        isShared: isShared || false,
        status: AssetStatus.AVAILABLE,
        categoryId,
        departmentId
      },
    });

    res.status(201).json({ message: 'Asset registered successfully', asset: newAsset });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to register asset' });
  }
};

export const getAssets = async (req: Request, res: Response) => {
  try {
    const { status, categoryId, location } = req.query;
    
    // Build dynamic filter
    const filter: any = {};
    if (status) filter.status = status;
    if (categoryId) filter.categoryId = categoryId;
    if (location) filter.location = { contains: String(location), mode: 'insensitive' };

    const assets = await prisma.asset.findMany({
      where: filter,
      include: {
        category: true,
        department: true,
      }
    });

    res.status(200).json(assets);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch assets' });
  }
};

export const getAssetById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    
    // Fetch asset with full lifecycle history
    const asset = await prisma.asset.findUnique({
      where: { id },
      include: {
        allocations: { include: { employee: true } },
        maintenances: { include: { employee: true } },
        category: true,
      }
    });

    if (!asset) return res.status(404).json({ error: 'Asset not found' });

    res.status(200).json(asset);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch asset details' });
  }
};