import { prisma } from '../config/prisma.config.js';
import { getCurrentDate, getTripLifecycleStatus } from '../utils/time.utils.js';

export class AnalyticsService {
  /**
   * Aggregate comprehensive real-time production analytics for Admin Dashboard
   */
  async getAdminAnalytics() {
    const now = getCurrentDate();
    const todayStart = new Date(new Date().setHours(0, 0, 0, 0));
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    // 1. Booking counts & Time-window breakdowns
    const totalBookingsCount = await prisma.booking.count({
      where: { bookingStatus: 'CONFIRMED' },
    });

    const todayBookingsCount = await prisma.booking.count({
      where: { bookingStatus: 'CONFIRMED', createdAt: { gte: todayStart } },
    });

    const weeklyBookingsCount = await prisma.booking.count({
      where: { bookingStatus: 'CONFIRMED', createdAt: { gte: weekAgo } },
    });

    const monthlyBookingsCount = await prisma.booking.count({
      where: { bookingStatus: 'CONFIRMED', createdAt: { gte: monthAgo } },
    });

    // 2. Revenue Breakdown
    const totalRevenueSum = await prisma.booking.aggregate({
      where: { bookingStatus: 'CONFIRMED' },
      _sum: { totalAmount: true },
    });
    const totalRevenue = Number(totalRevenueSum._sum.totalAmount || 0);

    const todayRevenueSum = await prisma.booking.aggregate({
      where: { bookingStatus: 'CONFIRMED', createdAt: { gte: todayStart } },
      _sum: { totalAmount: true },
    });
    const todayRevenue = Number(todayRevenueSum._sum.totalAmount || 0);

    const weeklyRevenueSum = await prisma.booking.aggregate({
      where: { bookingStatus: 'CONFIRMED', createdAt: { gte: weekAgo } },
      _sum: { totalAmount: true },
    });
    const weeklyRevenue = Number(weeklyRevenueSum._sum.totalAmount || 0);

    const monthlyRevenueSum = await prisma.booking.aggregate({
      where: { bookingStatus: 'CONFIRMED', createdAt: { gte: monthAgo } },
      _sum: { totalAmount: true },
    });
    const monthlyRevenue = Number(monthlyRevenueSum._sum.totalAmount || 0);

    // 3. Trips real-time status lifecycle breakdown
    const allTrips = await prisma.trip.findMany({
      include: {
        bus: { select: { id: true, busNumber: true, busType: true, totalCapacity: true } },
        route: { select: { id: true, sourceCity: true, destinationCity: true, distanceKm: true } },
        driver: { select: { id: true, fullName: true } },
        cleaner: { select: { id: true, fullName: true } },
        bookings: {
          where: { bookingStatus: 'CONFIRMED' },
          select: { totalAmount: true, passengers: { select: { id: true } } },
        },
      },
    });

    let scheduledCount = 0;
    let boardingCount = 0;
    let inTransitCount = 0;
    let completedCount = 0;
    let cancelledCount = 0;

    let totalSeatsCapacity = 0;
    let totalConfirmedPassengers = 0;

    const tripPerformance: Array<{
      tripId: string;
      routeName: string;
      busNumber: string;
      departureTime: Date;
      status: string;
      revenue: number;
      passengers: number;
      capacity: number;
      occupancyPercentage: number;
    }> = [];

    allTrips.forEach((t) => {
      const status = getTripLifecycleStatus(t.departureTime, t.arrivalTime, t.status);
      if (status === 'SCHEDULED') scheduledCount++;
      else if (status === 'BOARDING') boardingCount++;
      else if (status === 'IN_TRANSIT') inTransitCount++;
      else if (status === 'COMPLETED') completedCount++;
      else if (status === 'CANCELLED') cancelledCount++;

      let tripRev = 0;
      let tripPax = 0;
      t.bookings.forEach((b) => {
        tripRev += Number(b.totalAmount);
        tripPax += b.passengers.length;
      });

      totalSeatsCapacity += t.bus.totalCapacity;
      totalConfirmedPassengers += tripPax;

      const occ = t.bus.totalCapacity > 0 ? Math.round((tripPax / t.bus.totalCapacity) * 100) : 0;
      tripPerformance.push({
        tripId: t.id,
        routeName: `${t.route.sourceCity} ➔ ${t.route.destinationCity}`,
        busNumber: t.bus.busNumber,
        departureTime: t.departureTime,
        status,
        revenue: tripRev,
        passengers: tripPax,
        capacity: t.bus.totalCapacity,
        occupancyPercentage: occ,
      });
    });

    const overallOccupancyPercentage =
      totalSeatsCapacity > 0 ? Math.round((totalConfirmedPassengers / totalSeatsCapacity) * 100) : 0;

    // 4. Route Performance
    const routesWithBookings = await prisma.route.findMany({
      include: {
        trips: {
          include: {
            bookings: {
              where: { bookingStatus: 'CONFIRMED' },
              select: { totalAmount: true, passengers: { select: { id: true } } },
            },
          },
        },
      },
    });

    const routePerformance = routesWithBookings.map((r) => {
      let routeRevenue = 0;
      let routeBookedPassengers = 0;
      let routeCapacity = 0;

      r.trips.forEach((t) => {
        t.bookings.forEach((b) => {
          routeRevenue += Number(b.totalAmount);
          routeBookedPassengers += b.passengers.length;
        });
      });

      return {
        routeId: r.id,
        routeName: `${r.sourceCity} ➔ ${r.destinationCity}`,
        distanceKm: r.distanceKm,
        totalTrips: r.trips.length,
        totalRevenue: routeRevenue,
        bookedPassengers: routeBookedPassengers,
      };
    });

    routePerformance.sort((a, b) => b.totalRevenue - a.totalRevenue);

    // 5. Fleet Utilization Metrics
    const totalBuses = await prisma.bus.count();
    const activeBusesWithTrips = await prisma.bus.count({
      where: { trips: { some: { departureTime: { gte: now } } } },
    });
    const busUtilizationPercentage = totalBuses > 0 ? Math.round((activeBusesWithTrips / totalBuses) * 100) : 0;

    // 6. Staff Trip Count
    const driverTripStats = await prisma.driver.findMany({
      select: {
        id: true,
        fullName: true,
        _count: { select: { trips: true } },
      },
      orderBy: { trips: { _count: 'desc' } },
      take: 5,
    });

    return {
      operations: {
        totalTrips: allTrips.length,
        scheduledTrips: scheduledCount,
        boardingTrips: boardingCount,
        inTransitTrips: inTransitCount,
        completedTrips: completedCount,
        cancelledTrips: cancelledCount,
      },
      revenue: {
        totalRevenue,
        todayRevenue,
        weeklyRevenue,
        monthlyRevenue,
      },
      bookings: {
        totalBookingsCount,
        todayBookingsCount,
        weeklyBookingsCount,
        monthlyBookingsCount,
      },
      occupancy: {
        overallOccupancyPercentage,
        totalSeatsCapacity,
        totalConfirmedPassengers,
      },
      fleet: {
        totalBuses,
        activeBusesWithTrips,
        unassignedBuses: totalBuses - activeBusesWithTrips,
        busUtilizationPercentage,
      },
      routePerformance,
      topDrivers: driverTripStats.map((d) => ({ driverId: d.id, fullName: d.fullName, tripCount: d._count.trips })),
      tripPerformance: tripPerformance.sort((a, b) => b.revenue - a.revenue).slice(0, 10),
    };
  }
}

export const analyticsService = new AnalyticsService();
