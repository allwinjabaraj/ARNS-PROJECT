import { tripSearchRepository } from '../repositories/trip-search.repository.js';
import { SearchTripsInput } from '../models/trip.schema.js';

export class TripSearchService {
  async searchScheduledTrips(input: SearchTripsInput) {
    let startDate: Date | undefined = undefined;
    let endDate: Date | undefined = undefined;

    if (input.date) {
      const parsed = new Date(input.date);
      if (!isNaN(parsed.getTime())) {
        startDate = new Date(parsed.setHours(0, 0, 0, 0));
        endDate = new Date(parsed.setHours(23, 59, 59, 999));
      }
    }

    const busTypeFilter = input.busType || 'ALL';

    const rawTrips = await tripSearchRepository.searchTrips({
      sourceCity: input.sourceCity,
      destinationCity: input.destinationCity,
      startDate,
      endDate,
      busType: busTypeFilter,
    });

    // Process & Filter departure windows
    const formattedTrips = rawTrips.map((t) => {
      const totalSeats = t.bus.totalCapacity;
      
      const bookedSeatIds = new Set<string>();
      t.bookings.forEach((b) => {
        b.passengers.forEach((p) => bookedSeatIds.add(p.seatId));
      });

      const lockedSeatIds = new Set<string>();
      t.seatLocks.forEach((l) => lockedSeatIds.add(l.seatId));

      const unavailableCount = new Set([...bookedSeatIds, ...lockedSeatIds]).size;
      const availableSeats = Math.max(0, totalSeats - unavailableCount);

      const depDate = new Date(t.departureTime);
      const depHour = depDate.getHours();

      let windowName: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'NIGHT' = 'MORNING';
      if (depHour >= 6 && depHour < 12) windowName = 'MORNING';
      else if (depHour >= 12 && depHour < 18) windowName = 'AFTERNOON';
      else if (depHour >= 18 && depHour < 24) windowName = 'EVENING';
      else windowName = 'NIGHT';

      return {
        id: t.id,
        bus: {
          id: t.bus.id,
          busNumber: t.bus.busNumber,
          busType: t.bus.busType,
          totalCapacity: t.bus.totalCapacity,
        },
        route: {
          id: t.route.id,
          sourceCity: t.route.sourceCity,
          destinationCity: t.route.destinationCity,
          distanceKm: t.route.distanceKm,
          estimatedDurationMinutes: t.route.estimatedDurationMinutes,
          boardingPoints: t.route.boardingPoints,
          droppingPoints: t.route.droppingPoints,
        },
        departureTime: t.departureTime,
        arrivalTime: t.arrivalTime,
        durationMinutes: t.durationMinutes,
        basePrice: Number(t.basePrice),
        availableSeats,
        departureWindow: windowName,
      };
    });

    // Apply departureWindow filter if specified
    if (input.departureWindow && input.departureWindow !== 'ALL') {
      return formattedTrips.filter((t) => t.departureWindow === input.departureWindow);
    }

    return formattedTrips;
  }
}

export const tripSearchService = new TripSearchService();
