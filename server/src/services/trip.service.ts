import { tripRepository } from '../repositories/trip.repository.js';
import { busRepository } from '../repositories/bus.repository.js';
import { routeRepository } from '../repositories/route.repository.js';
import { staffRepository } from '../repositories/staff.repository.js';
import { CreateTripInput, UpdateTripInput } from '../models/admin.schema.js';
import { prisma } from '../config/prisma.config.js';
import { calculateDurationMinutes, formatDateTimeIST, getTripLifecycleStatus, getCurrentDate } from '../utils/time.utils.js';

export class TripService {
  async getAllTrips() {
    const trips = await tripRepository.getAllTrips();
    return trips.map((t) => {
      const computedStatus = getTripLifecycleStatus(t.departureTime, t.arrivalTime, t.status);
      return {
        ...t,
        computedStatus,
      };
    });
  }

  async listTrips() {
    return this.getAllTrips();
  }

  async getTripById(id: string) {
    const trip = await tripRepository.getTripById(id);
    if (!trip) throw new Error('Trip not found');
    const computedStatus = getTripLifecycleStatus(trip.departureTime, trip.arrivalTime, trip.status);
    return {
      ...trip,
      computedStatus,
    };
  }

  async getTravelHistory(filters: {
    startDate?: string;
    endDate?: string;
    status?: string;
    search?: string;
    busType?: string;
    occupancyFilter?: string;
  }) {
    const now = getCurrentDate();
    const where: any = {};

    if (filters.status && filters.status !== 'ALL') {
      if (filters.status === 'COMPLETED') {
        where.OR = [
          { status: 'COMPLETED' },
          { arrivalTime: { lte: now }, status: { not: 'CANCELLED' } },
        ];
      } else if (filters.status === 'IN_TRANSIT') {
        where.OR = [
          { status: 'ON_GOING' },
          { departureTime: { lte: now }, arrivalTime: { gte: now }, status: { not: 'CANCELLED' } },
        ];
      } else if (filters.status === 'SCHEDULED') {
        where.status = 'SCHEDULED';
        where.departureTime = { gt: now };
      } else {
        where.status = filters.status;
      }
    }

    if (filters.startDate && filters.endDate) {
      where.departureTime = {
        gte: new Date(filters.startDate),
        lte: new Date(filters.endDate),
      };
    }

    if (filters.busType && filters.busType !== 'ALL') {
      where.bus = { busType: filters.busType };
    }

    if (filters.search && filters.search.trim()) {
      const q = filters.search.trim();
      where.OR = [
        { route: { sourceCity: { contains: q, mode: 'insensitive' } } },
        { route: { destinationCity: { contains: q, mode: 'insensitive' } } },
        { bus: { busNumber: { contains: q, mode: 'insensitive' } } },
        { driver: { fullName: { contains: q, mode: 'insensitive' } } },
        { cleaner: { fullName: { contains: q, mode: 'insensitive' } } },
      ];
    }

    const rawTrips = await prisma.trip.findMany({
      where,
      orderBy: { departureTime: 'desc' },
      include: {
        bus: true,
        route: true,
        driver: true,
        cleaner: true,
        bookings: {
          where: { bookingStatus: 'CONFIRMED' },
          include: { passengers: true },
        },
      },
    });

    const formattedHistory = rawTrips.map((t) => {
      let totalRevenue = 0;
      let totalPassengers = 0;

      t.bookings.forEach((b) => {
        totalRevenue += Number(b.totalAmount);
        totalPassengers += b.passengers.length;
      });

      const capacity = t.bus.totalCapacity;
      const occupancyPercentage = capacity > 0 ? Math.round((totalPassengers / capacity) * 100) : 0;
      const computedStatus = getTripLifecycleStatus(t.departureTime, t.arrivalTime, t.status);

      return {
        id: t.id,
        tripStatus: t.status,
        computedStatus,
        bus: {
          id: t.bus.id,
          busNumber: t.bus.busNumber,
          busType: t.bus.busType,
          totalCapacity: capacity,
        },
        route: {
          id: t.route.id,
          sourceCity: t.route.sourceCity,
          destinationCity: t.route.destinationCity,
          distanceKm: t.route.distanceKm,
        },
        driver: {
          id: t.driver.id,
          fullName: t.driver.fullName,
          phone: t.driver.phone,
        },
        cleaner: {
          id: t.cleaner.id,
          fullName: t.cleaner.fullName,
        },
        departureTime: t.departureTime,
        arrivalTime: t.arrivalTime,
        durationMinutes: t.durationMinutes,
        basePrice: Number(t.basePrice),
        bookedSeats: totalPassengers,
        totalCapacity: capacity,
        occupancyPercentage,
        totalRevenue,
        bookingCount: t.bookings.length,
        createdAt: t.createdAt,
      };
    });

    if (filters.occupancyFilter && filters.occupancyFilter !== 'ALL') {
      if (filters.occupancyFilter === 'LOW') {
        return formattedHistory.filter((h) => h.occupancyPercentage < 50);
      } else if (filters.occupancyFilter === 'MEDIUM') {
        return formattedHistory.filter((h) => h.occupancyPercentage >= 50 && h.occupancyPercentage < 80);
      } else if (filters.occupancyFilter === 'HIGH') {
        return formattedHistory.filter((h) => h.occupancyPercentage >= 80 && h.occupancyPercentage < 100);
      } else if (filters.occupancyFilter === 'FULL') {
        return formattedHistory.filter((h) => h.occupancyPercentage >= 100);
      }
    }

    return formattedHistory;
  }

  async createTrip(input: CreateTripInput) {
    const bus = await busRepository.getBusById(input.busId);
    if (!bus) throw new Error('Bus not found');

    const route = await routeRepository.getRouteById(input.routeId);
    if (!route) throw new Error('Route not found');

    const driver = await staffRepository.getDriverById(input.driverId);
    if (!driver) throw new Error('Driver not found');

    const cleaner = await staffRepository.getCleanerById(input.cleanerId);
    if (!cleaner) throw new Error('Cleaner not found');

    const departureTime = new Date(input.departureTime);
    const arrivalTime = new Date(input.arrivalTime);

    if (isNaN(departureTime.getTime())) throw new Error('Invalid departure time format');
    if (isNaN(arrivalTime.getTime())) throw new Error('Invalid arrival time format');
    if (arrivalTime <= departureTime) throw new Error('Arrival time must be strictly after departure time');

    const durationMinutes = calculateDurationMinutes(departureTime, arrivalTime);

    const driverConflict = await prisma.trip.findFirst({
      where: {
        driverId: input.driverId,
        status: { not: 'CANCELLED' },
        departureTime: { lt: arrivalTime },
        arrivalTime: { gt: departureTime },
      },
      include: { driver: true, route: true },
    });

    if (driverConflict) {
      const depStr = formatDateTimeIST(driverConflict.departureTime);
      const arrStr = formatDateTimeIST(driverConflict.arrivalTime);
      throw new Error(
        `Driver ${driverConflict.driver.fullName} is already assigned to an overlapping trip (${driverConflict.route.sourceCity} ➔ ${driverConflict.route.destinationCity}) from ${depStr} to ${arrStr}.`
      );
    }

    const cleanerConflict = await prisma.trip.findFirst({
      where: {
        cleanerId: input.cleanerId,
        status: { not: 'CANCELLED' },
        departureTime: { lt: arrivalTime },
        arrivalTime: { gt: departureTime },
      },
      include: { cleaner: true, route: true },
    });

    if (cleanerConflict) {
      const depStr = formatDateTimeIST(cleanerConflict.departureTime);
      const arrStr = formatDateTimeIST(cleanerConflict.arrivalTime);
      throw new Error(
        `Cleaner ${cleanerConflict.cleaner.fullName} is already assigned to an overlapping trip (${cleanerConflict.route.sourceCity} ➔ ${cleanerConflict.route.destinationCity}) from ${depStr} to ${arrStr}.`
      );
    }

    return tripRepository.createTrip({
      busId: input.busId,
      routeId: input.routeId,
      driverId: input.driverId,
      cleanerId: input.cleanerId,
      departureTime,
      arrivalTime,
      durationMinutes,
      basePrice: input.basePrice,
      status: input.status,
    });
  }

  async updateTrip(id: string, input: UpdateTripInput) {
    const existingTrip = await this.getTripById(id);

    const updateData: any = { ...input };

    const departureTime = input.departureTime ? new Date(input.departureTime) : existingTrip.departureTime;
    const arrivalTime = input.arrivalTime ? new Date(input.arrivalTime) : existingTrip.arrivalTime;
    const driverId = input.driverId || existingTrip.driverId;
    const cleanerId = input.cleanerId || existingTrip.cleanerId;

    if (arrivalTime <= departureTime) {
      throw new Error('Arrival time must be strictly after departure time');
    }

    updateData.departureTime = departureTime;
    updateData.arrivalTime = arrivalTime;
    updateData.durationMinutes = calculateDurationMinutes(departureTime, arrivalTime);

    const driverConflict = await prisma.trip.findFirst({
      where: {
        id: { not: id },
        driverId,
        status: { not: 'CANCELLED' },
        departureTime: { lt: arrivalTime },
        arrivalTime: { gt: departureTime },
      },
      include: { driver: true, route: true },
    });

    if (driverConflict) {
      const depStr = formatDateTimeIST(driverConflict.departureTime);
      const arrStr = formatDateTimeIST(driverConflict.arrivalTime);
      throw new Error(
        `Driver ${driverConflict.driver.fullName} is already assigned to an overlapping trip (${driverConflict.route.sourceCity} ➔ ${driverConflict.route.destinationCity}) from ${depStr} to ${arrStr}.`
      );
    }

    const cleanerConflict = await prisma.trip.findFirst({
      where: {
        id: { not: id },
        cleanerId,
        status: { not: 'CANCELLED' },
        departureTime: { lt: arrivalTime },
        arrivalTime: { gt: departureTime },
      },
      include: { cleaner: true, route: true },
    });

    if (cleanerConflict) {
      const depStr = formatDateTimeIST(cleanerConflict.departureTime);
      const arrStr = formatDateTimeIST(cleanerConflict.arrivalTime);
      throw new Error(
        `Cleaner ${cleanerConflict.cleaner.fullName} is already assigned to an overlapping trip (${cleanerConflict.route.sourceCity} ➔ ${cleanerConflict.route.destinationCity}) from ${depStr} to ${arrStr}.`
      );
    }

    return tripRepository.updateTrip(id, updateData);
  }

  async deleteTrip(id: string) {
    const trip = await this.getTripById(id);
    if (trip.bookings?.length > 0) {
      throw new Error('Cannot delete trip with active passenger bookings');
    }
    return tripRepository.deleteTrip(id);
  }
}

export const tripService = new TripService();
