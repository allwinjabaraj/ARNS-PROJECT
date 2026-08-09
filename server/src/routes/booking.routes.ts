import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { createBookingSchema } from '../models/booking.schema.js';

const router = Router();

// Protect ALL booking routes with user authentication
router.use(authenticateToken);

router.post('/checkout', validateRequest(createBookingSchema), (req, res, next) =>
  bookingController.checkout(req as any, res, next)
);

router.get('/my-bookings', (req, res, next) =>
  bookingController.getMyBookings(req as any, res, next)
);

router.get('/:pnr', (req, res, next) =>
  bookingController.getTicket(req as any, res, next)
);

export default router;
