// server/src/modules/bookings/booking.routes.ts
import { Router } from 'express';
import { createBooking, cancelBooking } from './booking.controller';
import { authenticateToken } from '../../middleware/auth';

const router = Router();

// Any authenticated employee can book resources and cancel their bookings
router.post('/', authenticateToken, createBooking);
router.post('/:id/cancel', authenticateToken, cancelBooking);

export default router;