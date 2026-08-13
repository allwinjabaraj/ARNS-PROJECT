import { lockRepository } from '../repositories/lock.repository.js';
import { prisma } from '../config/prisma.config.js';
import { getCurrentDate, getTripLifecycleStatus } from '../utils/time.utils.js';

export class LockService {
  /**
   * Get seat availability layout for a trip with real-time status
   */
  async getTripSeatMap(tripId: string, currentUserId?: string) {
    // 1. Clean up stale locks first
    await lockRepository.deleteExpiredLocks();

    // 2. Fetch trip with bus & seats
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
      include: {
        bus: {
          include: {
            seats: {
              orderBy: [{ deck: 'asc' }, { seatNumber: 'asc' }],
            },
          },
        },
        route: {
          include: {
            boardingPoints: { orderBy: { departureOffsetMinutes: 'asc' } },
            droppingPoints: { orderBy: { arrivalOffsetMinutes: 'asc' } },
          },
        },
      },
    });

    if (!trip) {
      throw new Error('Trip not found');
    }

    const now = getCurrentDate();
    const lifecycleStatus = getTripLifecycleStatus(trip.departureTime, trip.arrivalTime, trip.status);

    if (trip.status === 'CANCELLED' || trip.departureTime <= now) {
      const err: any = new Error('This trip is no longer available for booking.');
      err.code = 'TRIP_EXPIRED';
      throw err;
    }

    // 3. Fetch all confirmed bookings for this trip
    const confirmedBookings = await prisma.bookingPassenger.findMany({
      where: {
        booking: {
          tripId,
          bookingStatus: 'CONFIRMED',
        },
      },
      select: { seatId: true },
    });
    const bookedSeatIds = new Set(confirmedBookings.map((b) => b.seatId));

    // 4. Fetch all active valid locks for this trip
    const activeLocks = await prisma.seatLock.findMany({
      where: {
        tripId,
        expiresAt: { gt: now },
      },
    });

    const lockMap = new Map<string, { userId: string; expiresAt: Date }>();
    activeLocks.forEach((l) => {
      lockMap.set(l.seatId, { userId: l.userId, expiresAt: l.expiresAt });
    });

    // 5. Map seats into layout items with computed price & availability status
    const basePrice = Number(trip.basePrice);

    const seatGrid = trip.bus.seats.map((seat) => {
      const price = Math.round(basePrice * Number(seat.priceMultiplier));
      let status: 'AVAILABLE' | 'LOCKED_BY_ME' | 'LOCKED_BY_OTHER' | 'BOOKED' = 'AVAILABLE';
      let lockExpiresAt: string | undefined = undefined;

      if (bookedSeatIds.has(seat.id)) {
        status = 'BOOKED';
      } else if (lockMap.has(seat.id)) {
        const lock = lockMap.get(seat.id)!;
        if (currentUserId && lock.userId === currentUserId) {
          status = 'LOCKED_BY_ME';
        } else {
          status = 'LOCKED_BY_OTHER';
        }
        lockExpiresAt = lock.expiresAt.toISOString();
      }

      return {
        id: seat.id,
        seatNumber: seat.seatNumber,
        deck: seat.deck,
        seatType: seat.seatType,
        price,
        status,
        lockExpiresAt,
      };
    });

    const availableCount = seatGrid.filter((s) => s.status === 'AVAILABLE' || s.status === 'LOCKED_BY_ME').length;

    return {
      tripId: trip.id,
      lifecycleStatus,
      bus: {
        busNumber: trip.bus.busNumber,
        busType: trip.bus.busType,
        totalCapacity: trip.bus.totalCapacity,
        layoutConfig: trip.bus.layoutConfig,
      },
      route: {
        sourceCity: trip.route.sourceCity,
        destinationCity: trip.route.destinationCity,
        distanceKm: trip.route.distanceKm,
        estimatedDurationMinutes: trip.route.estimatedDurationMinutes,
        boardingPoints: trip.route.boardingPoints,
        droppingPoints: trip.route.droppingPoints,
      },
      departureTime: trip.departureTime,
      arrivalTime: trip.arrivalTime,
      durationMinutes: trip.durationMinutes,
      basePrice: Number(trip.basePrice),
      availableCount,
      seats: seatGrid,
    };
  }

  /**
   * Lock seats for 10 minutes
   */
  async holdSeats(tripId: string, seatIds: string[], userId: string) {
    const now = getCurrentDate();
    const trip = await prisma.trip.findUnique({ where: { id: tripId }, select: { departureTime: true, status: true } });
    if (!trip) throw new Error('Trip not found');
    if (trip.status === 'CANCELLED' || trip.departureTime <= now) {
      const err: any = new Error('This trip is no longer available for booking.');
      err.code = 'TRIP_EXPIRED';
      throw err;
    }

    await lockRepository.deleteExpiredLocks();
    return lockRepository.holdSeatsAtomic(tripId, seatIds, userId);
  }

  /**
   * Release seat locks
   */
  async releaseSeats(tripId: string, userId: string, seatIds?: string[]) {
    return lockRepository.releaseUserLocks(tripId, userId, seatIds);
  }
}

export const lockService = new LockService();
