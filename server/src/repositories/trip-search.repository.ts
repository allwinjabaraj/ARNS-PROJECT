import { prisma } from '../config/prisma.config.js';

export interface SearchQueryFilters {
  sourceCity?: string;
  destinationCity?: string;
  startDate?: Date;
  endDate?: Date;
  busType?: string;
}

export class TripSearchRepository {
  async searchTrips(filters: SearchQueryFilters) {
    const where: any = {
      status: 'SCHEDULED',
    };

    if (filters.sourceCity || filters.destinationCity) {
      where.route = {};
      if (filters.sourceCity) {
        where.route.sourceCity = { contains: filters.sourceCity };
      }
      if (filters.destinationCity) {
        where.route.destinationCity = { contains: filters.destinationCity };
      }
    }

    if (filters.startDate && filters.endDate) {
      where.departureTime = {
        gte: filters.startDate,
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
          where: { expiresAt: { gt: new Date() } },
          select: { seatId: true },
        },
      },
    });

    return trips;
  }
}

export const tripSearchRepository = new TripSearchRepository();
