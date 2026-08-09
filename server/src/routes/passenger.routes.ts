import { Router } from 'express';
import { passengerController } from '../controllers/passenger.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { updateProfileSchema } from '../models/profile.schema.js';

const router = Router();

router.use(authenticateToken);

router.put('/profile', validateRequest(updateProfileSchema), (req, res, next) =>
  passengerController.updateProfile(req as any, res, next)
);

router.post('/bookings/:bookingId/cancel', (req, res, next) =>
  passengerController.cancelBooking(req as any, res, next)
);

export default router;
