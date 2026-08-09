import { tripRepository } from '../repositories/trip.repository.js';
import { busRepository } from '../repositories/bus.repository.js';
import { routeRepository } from '../repositories/route.repository.js';
import { staffRepository } from '../repositories/staff.repository.js';
import { CreateTripInput, UpdateTripInput } from '../models/admin.schema.js';

export class TripService {
  async getAllTrips() {
    return tripRepository.getAllTrips();
  }

  async listTrips() {
    return this.getAllTrips();
  }

  async getTripById(id: string) {
    const trip = await tripRepository.getTripById(id);
    if (!trip) throw new Error('Trip not found');
    return trip;
  }

  async createTrip(input: CreateTripInput) {
    // 1. Verify bus existence
    const bus = await busRepository.getBusById(input.busId);
    if (!bus) throw new Error('Bus not found');

    // 2. Verify route existence
    const route = await routeRepository.getRouteById(input.routeId);
    if (!route) throw new Error('Route not found');

    // 3. Verify driver existence
    const driver = await staffRepository.getDriverById(input.driverId);
    if (!driver) throw new Error('Driver not found');

    // 4. Verify cleaner existence
    const cleaner = await staffRepository.getCleanerById(input.cleanerId);
    if (!cleaner) throw new Error('Cleaner not found');

    // 5. Parse dates & duration
    const departureTime = new Date(input.departureTime);
    const arrivalTime = new Date(input.arrivalTime);

    if (arrivalTime <= departureTime) {
      throw new Error('Arrival time must be after departure time');
    }

    const durationMinutes = Math.round((arrivalTime.getTime() - departureTime.getTime()) / (1000 * 60));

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
    await this.getTripById(id);

    const updateData: any = { ...input };

    if (input.departureTime) updateData.departureTime = new Date(input.departureTime);
    if (input.arrivalTime) updateData.arrivalTime = new Date(input.arrivalTime);

    if (updateData.departureTime && updateData.arrivalTime) {
      if (updateData.arrivalTime <= updateData.departureTime) {
        throw new Error('Arrival time must be after departure time');
      }
      updateData.durationMinutes = Math.round(
        (updateData.arrivalTime.getTime() - updateData.departureTime.getTime()) / (1000 * 60)
      );
    }

    return tripRepository.updateTrip(id, updateData);
  }

  async deleteTrip(id: string) {
    const trip = await this.getTripById(id);
    if ((trip as any).bookings?.length > 0) {
      throw new Error('Cannot delete trip with active passenger bookings');
    }
    return tripRepository.deleteTrip(id);
  }
}

export const tripService = new TripService();
