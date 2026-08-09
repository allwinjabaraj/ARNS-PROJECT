import { staffRepository } from '../repositories/staff.repository.js';
import { CreateDriverInput, UpdateDriverInput, CreateCleanerInput, UpdateCleanerInput } from '../models/admin.schema.js';

export class StaffService {
  // DRIVER LOGIC
  async getAllDrivers() {
    return staffRepository.getAllDrivers();
  }

  async listDrivers() {
    return this.getAllDrivers();
  }

  async getDriverById(id: string) {
    const driver = await staffRepository.getDriverById(id);
    if (!driver) throw new Error('Driver not found');
    return driver;
  }

  async createDriver(input: CreateDriverInput) {
    const existing = await staffRepository.getDriverByLicense(input.licenseNumber);
    if (existing) {
      throw new Error(`Driver with license number ${input.licenseNumber} already exists`);
    }
    return staffRepository.createDriver(input);
  }

  async updateDriver(id: string, input: UpdateDriverInput) {
    await this.getDriverById(id);
    return staffRepository.updateDriver(id, input);
  }

  async deleteDriver(id: string) {
    const driver = await this.getDriverById(id);
    if ((driver as any)._count?.trips > 0) {
      throw new Error('Cannot delete driver assigned to active or scheduled trips');
    }
    return staffRepository.deleteDriver(id);
  }

  // CLEANER LOGIC
  async getAllCleaners() {
    return staffRepository.getAllCleaners();
  }

  async listCleaners() {
    return this.getAllCleaners();
  }

  async getCleanerById(id: string) {
    const cleaner = await staffRepository.getCleanerById(id);
    if (!cleaner) throw new Error('Cleaner not found');
    return cleaner;
  }

  async createCleaner(input: CreateCleanerInput) {
    const existing = await staffRepository.getCleanerByEmployeeId(input.employeeId);
    if (existing) {
      throw new Error(`Cleaner with employee ID ${input.employeeId} already exists`);
    }
    return staffRepository.createCleaner(input);
  }

  async updateCleaner(id: string, input: UpdateCleanerInput) {
    await this.getCleanerById(id);
    return staffRepository.updateCleaner(id, input);
  }

  async deleteCleaner(id: string) {
    const cleaner = await this.getCleanerById(id);
    if ((cleaner as any)._count?.trips > 0) {
      throw new Error('Cannot delete cleaner assigned to active or scheduled trips');
    }
    return staffRepository.deleteCleaner(id);
  }
}

export const staffService = new StaffService();
