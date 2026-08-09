import { Router } from 'express';
import { lockController } from '../controllers/lock.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { holdSeatsSchema, releaseSeatsSchema } from '../models/lock.schema.js';

const router = Router();

// Protect ALL seat locking routes with user authentication
router.use(authenticateToken);

router.post('/hold', validateRequest(holdSeatsSchema), (req, res, next) =>
  lockController.holdSeats(req as any, res, next)
);

router.post('/release', validateRequest(releaseSeatsSchema), (req, res, next) =>
  lockController.releaseSeats(req as any, res, next)
);

export default router;
