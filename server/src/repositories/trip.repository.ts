import { prisma } from '../config/prisma.config.js';

export class TripRepository {
  async getAllTrips() {
    return prisma.trip.findMany({
      orderBy: { departureTime: 'asc' },
      include: {
        bus: { select: { id: true, busNumber: true, busType: true, totalCapacity: true } },
        route: {
          select: {
            id: true,
            sourceCity: true,
            destinationCity: true,
            distanceKm: true,
            estimatedDurationMinutes: true,
            boardingPoints: true,
            droppingPoints: true,
          },
        },
        driver: { select: { id: true, fullName: true, phone: true, licenseNumber: true } },
        cleaner: { select: { id: true, fullName: true, phone: true, employeeId: true } },
        _count: { select: { bookings: true } },
      },
    });
  }

  async getTripById(id: string) {
    return prisma.trip.findUnique({
      where: { id },
      include: {
        bus: { include: { seats: true } },
        route: {
          include: {
            boardingPoints: { orderBy: { departureOffsetMinutes: 'asc' } },
            droppingPoints: { orderBy: { arrivalOffsetMinutes: 'asc' } },
          },
        },
        driver: true,
        cleaner: true,
        bookings: {
          include: {
            passengers: true,
          },
        },
      },
    });
  }

  async createTrip(data: {
    busId: string;
    routeId: string;
    driverId: string;
    cleanerId: string;
    departureTime: Date;
    arrivalTime: Date;
    durationMinutes: number;
    basePrice: number;
    status?: string;
  }) {
    return prisma.trip.create({
      data: {
        busId: data.busId,
        routeId: data.routeId,
        driverId: data.driverId,
        cleanerId: data.cleanerId,
        departureTime: data.departureTime,
        arrivalTime: data.arrivalTime,
        durationMinutes: data.durationMinutes,
        basePrice: data.basePrice,
        status: data.status || 'SCHEDULED',
      },
      include: {
        bus: true,
        route: true,
        driver: true,
        cleaner: true,
      },
    });
  }

  async updateTrip(
    id: string,
    data: Partial<{
      busId: string;
      routeId: string;
      driverId: string;
      cleanerId: string;
      departureTime: Date;
      arrivalTime: Date;
      durationMinutes: number;
      basePrice: number;
      status: string;
    }>
  ) {
    return prisma.trip.update({
      where: { id },
      data,
      include: {
        bus: true,
        route: true,
        driver: true,
        cleaner: true,
      },
    });
  }

  async deleteTrip(id: string) {
    return prisma.trip.delete({ where: { id } });
  }
}

export const tripRepository = new TripRepository();
