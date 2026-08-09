import { Response, NextFunction } from 'express';
import { bookingService } from '../services/booking.service.js';
import { sendSuccess, sendError } from '../utils/response.utils.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';

export class BookingController {
  async checkout(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const booking = await bookingService.processCheckout(userId, req.body);
      sendSuccess(res, 'Booking confirmed successfully!', booking, 201);
    } catch (error: any) {
      if (error.message.includes('declined by issuing bank') || error.message.includes('expired or is invalid') || error.message.includes('already been confirmed')) {
        sendError(res, error.message, null, 400);
        return;
      }
      next(error);
    }
  }

  async getTicket(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { pnr } = req.params;
      const userId = req.user!.userId;
      const userRole = req.user!.role;
      const ticket = await bookingService.getTicketByPNR(pnr, userId, userRole);
      sendSuccess(res, 'Ticket details retrieved', ticket);
    } catch (error: any) {
      if (error.message.includes('Unauthorized access')) {
        sendError(res, error.message, null, 403);
        return;
      }
      if (error.message.includes('was not found')) {
        sendError(res, error.message, null, 404);
        return;
      }
      next(error);
    }
  }

  async getMyBookings(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const bookings = await bookingService.getPassengerBookings(userId);
      sendSuccess(res, 'Passenger booking history retrieved', bookings);
    } catch (error) {
      next(error);
    }
  }
}

export const bookingController = new BookingController();
