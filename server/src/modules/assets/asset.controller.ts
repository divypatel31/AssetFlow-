// server/src/modules/assets/asset.controller.ts
import { Request, Response } from 'express';
import { prisma } from '../db';
import { AssetStatus, Prisma } from '@prisma/client';

// ---------------------------------------------------------------------------
// Create / Register
// ---------------------------------------------------------------------------
export const registerAsset = async (req: Request, res: Response) => {
  try {
    const { serialNumber, name, acquisitionDate, acquisitionCost, condition, location, isShared, categoryId, departmentId } = req.body;

    if (!name || !categoryId || !serialNumber) {
      return res.status(400).json({ error: 'Name, Category, and Serial Number are required.' });
    }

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
        departmentId: departmentId || null
      },
    });

    res.status(201).json({ message: 'Asset registered successfully', asset: newAsset });
  } catch (error) {
    console.error('Error registering asset:', error);
    res.status(500).json({ error: 'Failed to register asset' });
  }
};

// ---------------------------------------------------------------------------
// Read / Fetch
// ---------------------------------------------------------------------------
export const getAssets = async (req: Request, res: Response) => {
  try {
    const { status, categoryId, location, search } = req.query;
    
    // Build dynamic, strongly-typed filter
    const filter: Prisma.AssetWhereInput = {};
    
    if (status) filter.status = status as AssetStatus;
    if (categoryId) filter.categoryId = String(categoryId);
    if (location) filter.location = { contains: String(location), mode: 'insensitive' };
    if (search) {
      filter.OR = [
        { name: { contains: String(search), mode: 'insensitive' } },
        { assetTag: { contains: String(search), mode: 'insensitive' } },
        { serialNumber: { contains: String(search), mode: 'insensitive' } }
      ];
    }

    const assets = await prisma.asset.findMany({
      where: filter,
      include: {
        category: true,
        department: true,
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json(assets);
  } catch (error) {
    console.error('Error fetching assets:', error);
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
        allocations: { 
          include: { employee: true },
          orderBy: { createdAt: 'desc' }
        },
        maintenances: { 
          include: { employee: true },
          orderBy: { createdAt: 'desc' }
        },
        category: true,
        department: true
      }
    });

    if (!asset) return res.status(404).json({ error: 'Asset not found' });

    res.status(200).json(asset);
  } catch (error) {
    console.error('Error fetching asset details:', error);
    res.status(500).json({ error: 'Failed to fetch asset details' });
  }
};

// ---------------------------------------------------------------------------
// Update
// ---------------------------------------------------------------------------
export const updateAsset = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { name, condition, location, isShared, status, departmentId } = req.body;

    const updatedAsset = await prisma.asset.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(condition && { condition }),
        ...(location && { location }),
        ...(isShared !== undefined && { isShared }),
        ...(status && { status: status as AssetStatus }),
        ...(departmentId !== undefined && { departmentId: departmentId || null })
      }
    });

    res.status(200).json({ message: 'Asset updated successfully', asset: updatedAsset });
  } catch (error) {
    console.error('Error updating asset:', error);
    res.status(500).json({ error: 'Failed to update asset' });
  }
};

// ---------------------------------------------------------------------------
// Delete / Dispose
// ---------------------------------------------------------------------------
export const disposeAsset = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    
    // In an ERP, we rarely "hard delete" assets. Instead, we mark them as DISPOSED or RETIRED.
    const disposedAsset = await prisma.asset.update({
      where: { id },
      data: { status: AssetStatus.DISPOSED }
    });

    res.status(200).json({ message: 'Asset marked as disposed', asset: disposedAsset });
  } catch (error) {
    console.error('Error disposing asset:', error);
    res.status(500).json({ error: 'Failed to dispose asset' });
  }
};