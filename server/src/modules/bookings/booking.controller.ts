// server/src/modules/bookings/booking.controller.ts
import { Response } from 'express';
import prisma from '../db';
import { BookingStatus } from '@prisma/client';
import { AuthenticatedRequest } from '../../middleware/auth';

export const createBooking = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { assetId, startTime, endTime } = req.body;
    const employeeId = req.user?.id;

    if (!employeeId) return res.status(401).json({ error: 'Unauthorized' });

    const newStart = new Date(startTime);
    const newEnd = new Date(endTime);

    if (newStart >= newEnd) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }

    // 1. Verify the asset exists and is bookable
    const asset = await prisma.asset.findUnique({ where: { id: assetId } });
    if (!asset || !asset.isShared) {
      return res.status(400).json({ error: 'Asset is not a shared/bookable resource' });
    }

    // 2. Overlap Validation Engine
    // An overlap occurs if an existing booking starts before the new booking ends, 
    // AND ends after the new booking starts.
    const overlappingBookings = await prisma.booking.findFirst({
      where: {
        assetId: assetId,
        status: { not: BookingStatus.CANCELLED },
        AND: [
          { startTime: { lt: newEnd } },
          { endTime: { gt: newStart } }
        ]
      }
    });

    if (overlappingBookings) {
      return res.status(409).json({ error: 'Conflict: The resource is already booked during this time slot.' });
    }

    // 3. Create the booking
    const booking = await prisma.booking.create({
      data: {
        assetId,
        employeeId,
        startTime: newStart,
        endTime: newEnd,
        status: BookingStatus.UPCOMING
      }
    });

    res.status(201).json({ message: 'Resource booked successfully', booking });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
};

export const cancelBooking = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const bookingId = req.params.id as string;
    const employeeId = req.user?.id;

    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Ensure the user owns the booking (unless they are an admin/manager)
    if (booking.employeeId !== employeeId && req.user?.role === 'EMPLOYEE') {
      return res.status(403).json({ error: 'You can only cancel your own bookings' });
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.CANCELLED }
    });

    res.status(200).json({ message: 'Booking cancelled successfully', updatedBooking });
  } catch (error) {
    res.status(500).json({ error: 'Failed to cancel booking' });
  }
};