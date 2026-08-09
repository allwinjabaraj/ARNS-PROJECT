import { prisma } from '../config/prisma.config.js';

export class AdminUserRepository {
  /**
   * Find all users with role ADMIN or SUPER_ADMIN (excluding passwordHash)
   */
  async findAllAdmins() {
    return prisma.user.findMany({
      where: {
        role: { in: ['ADMIN', 'SUPER_ADMIN'] },
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Find admin user by ID
   */
  async findAdminById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  /**
   * Find raw user by ID including passwordHash
   */
  async findUserRawById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  }

  /**
   * Find user by email
   */
  async findUserByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  /**
   * Find user by phone
   */
  async findUserByPhone(phone: string) {
    return prisma.user.findUnique({ where: { phone } });
  }

  /**
   * Create new ADMIN account
   */
  async createAdmin(data: {
    fullName: string;
    email: string;
    phone: string;
    passwordHash: string;
  }) {
    return prisma.user.create({
      data: {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        passwordHash: data.passwordHash,
        role: 'ADMIN',
        status: 'ACTIVE',
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  /**
   * Update admin user details (fullName, email, phone)
   */
  async updateAdmin(id: string, data: Partial<{ fullName: string; email: string; phone: string }>) {
    return prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  /**
   * Update status (ACTIVE / INACTIVE)
   */
  async updateAdminStatus(id: string, status: 'ACTIVE' | 'INACTIVE') {
    return prisma.user.update({
      where: { id },
      data: { status },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  /**
   * Reset password hash
   */
  async updateAdminPasswordHash(id: string, passwordHash: string) {
    return prisma.user.update({
      where: { id },
      data: { passwordHash },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  /**
   * Delete admin account
   */
  async deleteAdmin(id: string) {
    return prisma.user.delete({ where: { id } });
  }
}

export const adminUserRepository = new AdminUserRepository();
