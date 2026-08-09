import { busRepository } from '../repositories/bus.repository.js';
import { CreateBusInput, UpdateBusInput } from '../models/admin.schema.js';

export class BusService {
  async getAllBuses() {
    return busRepository.getAllBuses();
  }

  async listBuses() {
    return this.getAllBuses();
  }

  async getBusById(id: string) {
    const bus = await busRepository.getBusById(id);
    if (!bus) throw new Error('Bus not found');
    return bus;
  }

  async createBus(input: CreateBusInput) {
    const existing = await busRepository.getBusByNumber(input.busNumber);
    if (existing) {
      throw new Error(`Bus with number ${input.busNumber} already exists`);
    }

    return busRepository.createBus(input);
  }

  async updateBus(id: string, input: UpdateBusInput) {
    await this.getBusById(id);
    return busRepository.updateBus(id, input);
  }

  async deleteBus(id: string) {
    const bus = await this.getBusById(id);
    if ((bus as any)._count?.trips > 0) {
      throw new Error('Cannot delete bus assigned to active or scheduled trips');
    }
    return busRepository.deleteBus(id);
  }
}

export const busService = new BusService();
