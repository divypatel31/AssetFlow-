// server/src/modules/bookings/booking.routes.ts
import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth';
import { createBooking, cancelBooking, getBookings } from './booking.controller';

const router = Router();

// ==========================================
// Security: Apply authentication globally
// ==========================================
router.use(authenticateToken);

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
// Any authenticated employee can view, book resources, and cancel their bookings
router.get('/', getBookings);
router.post('/', createBooking);
router.post('/:id/cancel', cancelBooking);

export default router;