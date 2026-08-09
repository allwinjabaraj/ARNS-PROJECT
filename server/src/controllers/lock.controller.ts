import { Response, NextFunction } from 'express';
import { lockService } from '../services/lock.service.js';
import { sendSuccess } from '../utils/response.utils.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';

export class LockController {
  async holdSeats(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { tripId, seatIds } = req.body;
      const lockResult = await lockService.holdSeats(tripId, seatIds, userId);
      sendSuccess(res, 'Seats successfully reserved for 10 minutes', lockResult, 201);
    } catch (error: any) {
      if (error.message.includes('already booked') || error.message.includes('currently held')) {
        res.status(409).json({
          success: false,
          message: error.message,
        });
        return;
      }
      next(error);
    }
  }

  async releaseSeats(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { tripId, seatIds } = req.body;
      await lockService.releaseSeats(tripId, userId, seatIds);
      sendSuccess(res, 'Seats released successfully');
    } catch (error) {
      next(error);
    }
  }
}

export const lockController = new LockController();
