import { Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.config.js';
import { sendSuccess, sendError } from '../utils/response.utils.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';

export class PassengerController {
  async updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { fullName, phone } = req.body;

      // Check phone uniqueness
      const existingPhone = await prisma.user.findFirst({
        where: { phone, id: { not: userId } },
      });
      if (existingPhone) {
        sendError(res, 'This phone number is already registered to another account', null, 409);
        return;
      }

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { fullName, phone }, // Explicitly ignore any role escalation attempts
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          createdAt: true,
        },
      });

      sendSuccess(res, 'Profile updated successfully', updatedUser);
    } catch (error) {
      next(error);
    }
  }

  async cancelBooking(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { bookingId } = req.params;

      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: { trip: true },
      });

      if (!booking) {
        sendError(res, 'Booking not found', null, 404);
        return;
      }

      // Ownership Check (Bypassed for ADMIN & SUPER_ADMIN)
      const isStaffAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user!.role);
      if (booking.userId !== userId && !isStaffAdmin) {
        sendError(res, 'Unauthorized access: You do not own this booking', null, 403);
        return;
      }

      if (booking.bookingStatus === 'CANCELLED') {
        sendError(res, 'This booking has already been cancelled.', null, 400);
        return;
      }

      // Check departure time: Cannot cancel if bus has already departed
      if (new Date() >= new Date(booking.trip.departureTime)) {
        sendError(res, 'Cannot cancel ticket after bus departure time.', null, 400);
        return;
      }

      // Update Booking & Payment status to CANCELLED / REFUNDED
      const updatedBooking = await prisma.booking.update({
        where: { id: bookingId },
        data: {
          bookingStatus: 'CANCELLED',
          paymentStatus: 'REFUNDED',
          payment: {
            update: {
              status: 'REFUNDED',
            },
          },
        },
        include: { passengers: true },
      });

      sendSuccess(res, 'Ticket cancelled successfully. Refund initiated to original payment method.', updatedBooking);
    } catch (error) {
      next(error);
    }
  }
}

export const passengerController = new PassengerController();
