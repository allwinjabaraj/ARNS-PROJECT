import { prisma } from '../config/prisma.config.js';

export class AnalyticsService {
  /**
   * Aggregate real-time database metrics for Admin Dashboard
   */
  async getAdminAnalytics() {
    // 1. Total confirmed bookings count
    const totalBookingsCount = await prisma.booking.count({
      where: { bookingStatus: 'CONFIRMED' },
    });

    // 2. Total revenue sum from confirmed bookings
    const totalRevenueSum = await prisma.booking.aggregate({
      where: { bookingStatus: 'CONFIRMED' },
      _sum: { totalAmount: true },
    });
    const totalRevenue = Number(totalRevenueSum._sum.totalAmount || 0);

    // 3. Trips status breakdown
    const tripStatusCounts = await prisma.trip.groupBy({
      by: ['status'],
      _count: { id: true },
    });

    const statusMap: Record<string, number> = {
      SCHEDULED: 0,
      ON_GOING: 0,
      COMPLETED: 0,
      CANCELLED: 0,
    };
    tripStatusCounts.forEach((item) => {
      statusMap[item.status] = item._count.id;
    });

    // 4. Overall Seat Occupancy Percentage across all scheduled & completed trips
    const allTrips = await prisma.trip.findMany({
      include: {
        bus: { select: { totalCapacity: true } },
        bookings: {
          where: { bookingStatus: 'CONFIRMED' },
          select: { passengers: { select: { id: true } } },
        },
      },
    });

    let totalSeatsCapacity = 0;
    let totalConfirmedPassengers = 0;

    allTrips.forEach((t) => {
      totalSeatsCapacity += t.bus.totalCapacity;
      t.bookings.forEach((b) => {
        totalConfirmedPassengers += b.passengers.length;
      });
    });

    const overallOccupancyPercentage =
      totalSeatsCapacity > 0
        ? Math.round((totalConfirmedPassengers / totalSeatsCapacity) * 100)
        : 0;

    // 5. Revenue by Route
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

    // Sort top performing routes by revenue
    routePerformance.sort((a, b) => b.totalRevenue - a.totalRevenue);

    // 6. Occupancy Rate by Bus Type
    const busesWithTrips = await prisma.bus.findMany({
      include: {
        trips: {
          include: {
            bookings: {
              where: { bookingStatus: 'CONFIRMED' },
              select: { passengers: { select: { id: true } } },
            },
          },
        },
      },
    });

    const busTypeStatsMap = new Map<string, { capacity: number; booked: number }>();

    busesWithTrips.forEach((b) => {
      const type = b.busType;
      if (!busTypeStatsMap.has(type)) {
        busTypeStatsMap.set(type, { capacity: 0, booked: 0 });
      }

      const stat = busTypeStatsMap.get(type)!;
      b.trips.forEach((t) => {
        stat.capacity += b.totalCapacity;
        t.bookings.forEach((bk) => {
          stat.booked += bk.passengers.length;
        });
      });
    });

    const busTypeOccupancy = Array.from(busTypeStatsMap.entries()).map(([busType, stat]) => {
      const rate = stat.capacity > 0 ? Math.round((stat.booked / stat.capacity) * 100) : 0;
      return {
        busType,
        totalCapacity: stat.capacity,
        bookedPassengers: stat.booked,
        occupancyRatePercentage: rate,
      };
    });

    return {
      totalBookingsCount,
      totalRevenue,
      overallOccupancyPercentage,
      totalConfirmedPassengers,
      tripStatusCounts: statusMap,
      routePerformance,
      busTypeOccupancy,
    };
  }
}

export const analyticsService = new AnalyticsService();
