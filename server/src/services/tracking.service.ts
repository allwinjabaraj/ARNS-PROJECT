import { prisma } from '../config/prisma.config.js';

export interface TrackingSimulationResult {
  tripId: string;
  busNumber: string;
  busType: string;
  sourceCity: string;
  destinationCity: string;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  status: 'SCHEDULED' | 'ON_GOING' | 'COMPLETED' | 'CANCELLED';
  progressPercentage: number;
  currentCheckpoint: string;
  nextCheckpoint: string;
  estimatedMinutesRemaining: number;
  simulatedSpeedKmH: number;
  boardingStops: Array<{ stopName: string; landmark?: string | null; departureOffsetMinutes: number }>;
  droppingStops: Array<{ stopName: string; landmark?: string | null; arrivalOffsetMinutes: number }>;
}

export class TrackingService {
  /**
   * Calculate simulated live bus journey progress based on departure/arrival timestamps
   */
  async getLiveTrackingSimulation(tripId: string): Promise<TrackingSimulationResult> {
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
      include: {
        bus: true,
        route: {
          include: {
            boardingPoints: { orderBy: { departureOffsetMinutes: 'asc' } },
            droppingPoints: { orderBy: { arrivalOffsetMinutes: 'asc' } },
          },
        },
      },
    });

    if (!trip) throw new Error('Trip not found');

    const now = new Date();
    const depTime = new Date(trip.departureTime);
    const arrTime = new Date(trip.arrivalTime);
    const totalDurationMs = arrTime.getTime() - depTime.getTime();

    let computedStatus: 'SCHEDULED' | 'ON_GOING' | 'COMPLETED' | 'CANCELLED' = trip.status as 'SCHEDULED' | 'ON_GOING' | 'COMPLETED' | 'CANCELLED';
    let progressPercentage = 0;
    let currentCheckpoint = 'Origin Terminal';
    let nextCheckpoint = trip.route.boardingPoints[0]?.stopName || 'Highway Route';
    let estimatedMinutesRemaining = trip.durationMinutes;
    let simulatedSpeedKmH = 0;

    if (trip.status === 'CANCELLED') {
      computedStatus = 'CANCELLED';
      currentCheckpoint = 'Trip Cancelled';
      nextCheckpoint = 'N/A';
      estimatedMinutesRemaining = 0;
    } else if (now < depTime) {
      // Before departure
      computedStatus = 'SCHEDULED';
      progressPercentage = 0;
      currentCheckpoint = `Bus parked at ${trip.route.sourceCity} Terminal`;
      nextCheckpoint = trip.route.boardingPoints[0]?.stopName || 'First Boarding Stop';
      const diffMs = depTime.getTime() - now.getTime();
      estimatedMinutesRemaining = Math.ceil(diffMs / (1000 * 60)) + trip.durationMinutes;
      simulatedSpeedKmH = 0;
    } else if (now > arrTime) {
      // Trip completed
      computedStatus = 'COMPLETED';
      progressPercentage = 100;
      currentCheckpoint = `Arrived at ${trip.route.destinationCity} Main Terminal`;
      nextCheckpoint = 'Destination Reached';
      estimatedMinutesRemaining = 0;
      simulatedSpeedKmH = 0;
    } else {
      // Journey in progress (ON_GOING)
      computedStatus = 'ON_GOING';
      const elapsedMs = now.getTime() - depTime.getTime();
      progressPercentage = Math.min(100, Math.max(0, Math.round((elapsedMs / totalDurationMs) * 100)));

      const remainingMs = arrTime.getTime() - now.getTime();
      estimatedMinutesRemaining = Math.max(0, Math.ceil(remainingMs / (1000 * 60)));
      simulatedSpeedKmH = 68; // Simulated average highway cruise speed

      // Calculate current & next stop checkpoint based on progress
      const boardingStops = trip.route.boardingPoints;
      const droppingStops = trip.route.droppingPoints;
      const allStops = [...boardingStops.map((b) => b.stopName), ...droppingStops.map((d) => d.stopName)];

      if (allStops.length > 0) {
        const stopIndex = Math.min(
          allStops.length - 1,
          Math.floor((progressPercentage / 100) * allStops.length)
        );
        currentCheckpoint = `En route near ${allStops[stopIndex]}`;
        nextCheckpoint = allStops[stopIndex + 1] || `${trip.route.destinationCity} Final Drop`;
      } else {
        currentCheckpoint = `En route on ${trip.route.sourceCity}-${trip.route.destinationCity} Express Highway`;
        nextCheckpoint = `${trip.route.destinationCity} Terminal`;
      }
    }

    return {
      tripId: trip.id,
      busNumber: trip.bus.busNumber,
      busType: trip.bus.busType,
      sourceCity: trip.route.sourceCity,
      destinationCity: trip.route.destinationCity,
      departureTime: trip.departureTime.toISOString(),
      arrivalTime: trip.arrivalTime.toISOString(),
      durationMinutes: trip.durationMinutes,
      status: computedStatus,
      progressPercentage,
      currentCheckpoint,
      nextCheckpoint,
      estimatedMinutesRemaining,
      simulatedSpeedKmH,
      boardingStops: trip.route.boardingPoints,
      droppingStops: trip.route.droppingPoints,
    };
  }
}

export const trackingService = new TrackingService();
