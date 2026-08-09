import { Router } from 'express';
import { tripPublicController } from '../controllers/trip-public.controller.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { searchTripsSchema } from '../models/trip.schema.js';
import { optionalAuthenticateToken } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/search', validateRequest(searchTripsSchema), (req, res, next) =>
  tripPublicController.searchTrips(req, res, next)
);

router.get('/:id/seats', optionalAuthenticateToken, (req, res, next) =>
  tripPublicController.getSeatMap(req as any, res, next)
);

router.get('/:id/tracking', (req, res, next) =>
  tripPublicController.getTrackingSimulation(req, res, next)
);

export default router;
