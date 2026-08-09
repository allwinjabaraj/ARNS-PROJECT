import { Request, Response, NextFunction } from 'express';
import { analyticsService } from '../services/analytics.service.js';
import { trackingService } from '../services/tracking.service.js';
import { sendSuccess } from '../utils/response.utils.js';

export class AnalyticsController {
  async getAnalytics(_req: Request, res: Response, next: NextFunction) {
    try {
      const metrics = await analyticsService.getAdminAnalytics();
      sendSuccess(res, 'Admin system metrics retrieved', metrics);
    } catch (error) {
      next(error);
    }
  }

  async getTrackingSimulation(req: Request, res: Response, next: NextFunction) {
    try {
      const { tripId } = req.params;
      const tracking = await trackingService.getLiveTrackingSimulation(tripId);
      sendSuccess(res, 'Live journey progress tracking retrieved', tracking);
    } catch (error) {
      next(error);
    }
  }
}

export const analyticsController = new AnalyticsController();
