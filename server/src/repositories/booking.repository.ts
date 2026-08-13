import { prisma } from '../config/prisma.config.js';
import { pnrService } from '../services/pnr.service.js';
import { PassengerDetailInput } from '../models/booking.schema.js';
import { getCurrentDate } from '../utils/time.utils.js';
import crypto from 'crypto';

export class BookingRepository {
  /**
   * Execute atomic booking transaction with explicit timeout for cloud database poolers
   */
  async createConfirmedBookingTx(data: {
    userId: string;
    tripId: string;
    boardingPointId: string;
    droppingPointId: string;
    seatIds: string[];
    passengers: PassengerDetailInput[];
  }) {
    return prisma.$transaction(
      async (tx) => {
        const now = getCurrentDate();

        // 1. Verify trip existence & time validity
        const trip = await tx.trip.findUnique({
          where: { id: data.tripId },
          include: {
            bus: { include: { seats: true } },
            route: {
              include: {
                boardingPoints: true,
                droppingPoints: true,
              },
            },
          },
        });

        if (!trip) {
          throw new Error('Trip not found');
        }

        if (trip.status === 'CANCELLED') {
          const err: any = new Error('This trip has been cancelled and is no longer available for booking.');
          err.code = 'TRIP_CANCELLED';
          throw err;
        }

        if (trip.departureTime <= now) {
          const err: any = new Error('This trip is no longer available for booking.');
          err.code = 'TRIP_EXPIRED';
          throw err;
        }

        // 2. Verify boarding & dropping points belong to this route
        const validBoarding = trip.route.boardingPoints.some((b) => b.id === data.boardingPointId);
        const validDropping = trip.route.droppingPoints.some((d) => d.id === data.droppingPointId);

        if (!validBoarding || !validDropping) {
          throw new Error('Invalid boarding or dropping point selected for this route');
        }

        // 3. Verify user's seat locks are active and valid
        const validLocks = await tx.seatLock.findMany({
          where: {
            tripId: data.tripId,
            seatId: { in: data.seatIds },
            userId: data.userId,
            expiresAt: { gt: now },
          },
        });

        if (validLocks.length !== data.seatIds.length) {
          throw new Error('Your seat reservation lock has expired or is invalid. Please select your seats again.');
        }

        // 4. Verify seats are not already booked by another user
        const existingBookings = await tx.bookingPassenger.findMany({
          where: {
            seatId: { in: data.seatIds },
            booking: {
              tripId: data.tripId,
              bookingStatus: 'CONFIRMED',
            },
          },
          include: { seat: true },
        });

        if (existingBookings.length > 0) {
          const bookedNumbers = existingBookings.map((b) => b.seat.seatNumber).join(', ');
          throw new Error(`Seat(s) [${bookedNumbers}] have already been confirmed by another passenger.`);
        }

        // 5. Calculate total fare server-side
        const basePrice = Number(trip.basePrice);
        const seatMap = new Map(trip.bus.seats.map((s) => [s.id, s]));

        let totalAmount = 0;
        data.seatIds.forEach((seatId) => {
          const seat = seatMap.get(seatId);
          if (!seat) throw new Error(`Seat ${seatId} does not exist on this bus`);
          const price = Math.round(basePrice * Number(seat.priceMultiplier));
          totalAmount += price;
        });

        // 6. Generate unique PNR & Mock Transaction ID
        const pnr = await pnrService.generateUniquePNR();
        const mockTxnId = `MOCK-TXN-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

        // 7. Create Booking Record
        const booking = await tx.booking.create({
          data: {
            pnr,
            userId: data.userId,
            tripId: data.tripId,
            boardingPointId: data.boardingPointId,
            droppingPointId: data.droppingPointId,
            totalAmount,
            bookingStatus: 'CONFIRMED',
            paymentStatus: 'MOCK_PAID',
            passengers: {
              create: data.passengers.map((p) => ({
                seatId: p.seatId,
                passengerName: p.passengerName,
                age: p.age,
                gender: p.gender,
              })),
            },
            payment: {
              create: {
                amount: totalAmount,
                mockTransactionId: mockTxnId,
                status: 'MOCK_PAID',
              },
            },
          },
          include: {
            trip: {
              include: {
                bus: true,
                route: true,
              },
            },
            boardingPoint: true,
            droppingPoint: true,
            passengers: {
              include: { seat: true },
            },
            payment: true,
          },
        });

        // 8. Delete/consume active seat locks
        await tx.seatLock.deleteMany({
          where: {
            tripId: data.tripId,
            seatId: { in: data.seatIds },
          },
        });

        return booking;
      },
      {
        maxWait: 10000,
        timeout: 20000,
      }
    );
  }

  /**
   * Find booking by PNR
   */
  async getBookingByPNR(pnr: string) {
    return prisma.booking.findUnique({
      where: { pnr },
      include: {
        user: { select: { id: true, fullName: true, email: true, phone: true } },
        trip: {
          include: {
            bus: true,
            route: true,
            driver: { select: { id: true, fullName: true, phone: true } },
            cleaner: { select: { id: true, fullName: true, phone: true } },
          },
        },
        boardingPoint: true,
        droppingPoint: true,
        passengers: {
          include: { seat: true },
        },
        payment: true,
      },
    });
  }

  /**
   * Get all bookings for a user (historical bookings remain available)
   */
  async getUserBookings(userId: string) {
    return prisma.booking.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        trip: {
          include: {
            bus: true,
            route: true,
          },
        },
        boardingPoint: true,
        droppingPoint: true,
        passengers: {
          include: { seat: true },
        },
        payment: true,
      },
    });
  }
}

export const bookingRepository = new BookingRepository();
