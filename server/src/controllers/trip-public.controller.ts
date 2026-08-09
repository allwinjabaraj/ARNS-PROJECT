import { Request, Response, NextFunction } from 'express';
import { tripSearchService } from '../services/trip-search.service.js';
import { lockService } from '../services/lock.service.js';
import { trackingService } from '../services/tracking.service.js';
import { sendSuccess } from '../utils/response.utils.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';

export class TripPublicController {
  async searchTrips(req: Request, res: Response, next: NextFunction) {
    try {
      const trips = await tripSearchService.searchScheduledTrips(req.query as any);
      sendSuccess(res, 'Matching trips retrieved', trips);
    } catch (error) {
      next(error);
    }
  }

  async getSeatMap(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;
      const seatMap = await lockService.getTripSeatMap(id, userId);
      sendSuccess(res, 'Trip seat layout retrieved', seatMap);
    } catch (error) {
      next(error);
    }
  }

  async getTrackingSimulation(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const tracking = await trackingService.getLiveTrackingSimulation(id);
      sendSuccess(res, 'Live journey progress tracking retrieved', tracking);
    } catch (error) {
      next(error);
    }
  }
}

export const tripPublicController = new TripPublicController();
