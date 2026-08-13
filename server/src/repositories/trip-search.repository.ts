import { prisma } from '../config/prisma.config.js';
import { getCurrentDate } from '../utils/time.utils.js';

export interface SearchQueryFilters {
  sourceCity?: string;
  destinationCity?: string;
  startDate?: Date;
  endDate?: Date;
  busType?: string;
}

export class TripSearchRepository {
  async searchTrips(filters: SearchQueryFilters) {
    const now = getCurrentDate();

    const where: any = {
      status: 'SCHEDULED',
      departureTime: {
        gt: now, // Exclude past/departed trips
      },
    };

    if (filters.sourceCity || filters.destinationCity) {
      where.route = {};
      if (filters.sourceCity) {
        where.route.sourceCity = { contains: filters.sourceCity, mode: 'insensitive' };
      }
      if (filters.destinationCity) {
        where.route.destinationCity = { contains: filters.destinationCity, mode: 'insensitive' };
      }
    }

    if (filters.startDate && filters.endDate) {
      const effectiveStart = filters.startDate > now ? filters.startDate : now;
      where.departureTime = {
        gte: effectiveStart,
        lte: filters.endDate,
      };
    }

    if (filters.busType && filters.busType !== 'ALL') {
      where.bus = {
        busType: filters.busType,
      };
    }

    const trips = await prisma.trip.findMany({
      where,
      orderBy: { departureTime: 'asc' },
      include: {
        bus: {
          select: {
            id: true,
            busNumber: true,
            busType: true,
            totalCapacity: true,
            layoutConfig: true,
            seats: { select: { id: true } },
          },
        },
        route: {
          include: {
            boardingPoints: { orderBy: { departureOffsetMinutes: 'asc' } },
            droppingPoints: { orderBy: { arrivalOffsetMinutes: 'asc' } },
          },
        },
        bookings: {
          where: { bookingStatus: 'CONFIRMED' },
          include: { passengers: { select: { seatId: true } } },
        },
        seatLocks: {
          where: { expiresAt: { gt: now } },
          select: { seatId: true },
        },
      },
    });

    return trips;
  }
}

export const tripSearchRepository = new TripSearchRepository();
