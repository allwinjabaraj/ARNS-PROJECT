import { prisma } from '../config/prisma.config.js';

export class StaffRepository {
  // --- DRIVERS ---
  async getAllDrivers() {
    return prisma.driver.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { trips: true } } },
    });
  }

  async getDriverById(id: string) {
    return prisma.driver.findUnique({
      where: { id },
      include: { _count: { select: { trips: true } } },
    });
  }

  async getDriverByLicense(licenseNumber: string) {
    return prisma.driver.findUnique({ where: { licenseNumber } });
  }

  async createDriver(data: { fullName: string; phone: string; licenseNumber: string; status?: string }) {
    return prisma.driver.create({ data });
  }

  async updateDriver(id: string, data: Partial<{ fullName: string; phone: string; licenseNumber: string; status: string }>) {
    return prisma.driver.update({ where: { id }, data });
  }

  async deleteDriver(id: string) {
    return prisma.driver.delete({ where: { id } });
  }

  // --- CLEANERS ---
  async getAllCleaners() {
    return prisma.cleaner.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { trips: true } } },
    });
  }

  async getCleanerById(id: string) {
    return prisma.cleaner.findUnique({
      where: { id },
      include: { _count: { select: { trips: true } } },
    });
  }

  async getCleanerByEmployeeId(employeeId: string) {
    return prisma.cleaner.findUnique({ where: { employeeId } });
  }

  async createCleaner(data: { fullName: string; phone: string; employeeId: string; status?: string }) {
    return prisma.cleaner.create({ data });
  }

  async updateCleaner(id: string, data: Partial<{ fullName: string; phone: string; employeeId: string; status: string }>) {
    return prisma.cleaner.update({ where: { id }, data });
  }

  async deleteCleaner(id: string) {
    return prisma.cleaner.delete({ where: { id } });
  }
}

export const staffRepository = new StaffRepository();
