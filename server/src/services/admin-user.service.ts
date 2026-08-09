import bcrypt from 'bcryptjs';
import { adminUserRepository } from '../repositories/admin-user.repository.js';
import { CreateAdminInput, UpdateAdminInput, ResetAdminPasswordInput, UpdateAdminStatusInput } from '../models/admin-user.schema.js';

export class AdminUserService {
  async getAllAdmins() {
    return adminUserRepository.findAllAdmins();
  }

  async getAdminById(id: string) {
    const admin = await adminUserRepository.findAdminById(id);
    if (!admin) {
      throw new Error('Admin account not found');
    }
    return admin;
  }

  async createAdmin(input: CreateAdminInput) {
    // 1. Verify email uniqueness
    const existingEmail = await adminUserRepository.findUserByEmail(input.email);
    if (existingEmail) {
      throw new Error('An account with this email address already exists');
    }

    // 2. Verify phone uniqueness
    const existingPhone = await adminUserRepository.findUserByPhone(input.phone);
    if (existingPhone) {
      throw new Error('An account with this phone number already exists');
    }

    // 3. Hash password
    const passwordHash = await bcrypt.hash(input.password, 10);

    // 4. Create ADMIN user
    return adminUserRepository.createAdmin({
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      passwordHash,
    });
  }

  async updateAdmin(id: string, input: UpdateAdminInput) {
    const existing = await adminUserRepository.findAdminById(id);
    if (!existing) {
      throw new Error('Admin account not found');
    }

    if (input.email && input.email !== existing.email) {
      const emailTaken = await adminUserRepository.findUserByEmail(input.email);
      if (emailTaken) {
        throw new Error('An account with this email address already exists');
      }
    }

    if (input.phone && input.phone !== existing.phone) {
      const phoneTaken = await adminUserRepository.findUserByPhone(input.phone);
      if (phoneTaken) {
        throw new Error('An account with this phone number already exists');
      }
    }

    return adminUserRepository.updateAdmin(id, input);
  }

  async updateAdminStatus(id: string, input: UpdateAdminStatusInput) {
    const existing = await adminUserRepository.findAdminById(id);
    if (!existing) {
      throw new Error('Admin account not found');
    }

    if (existing.role === 'SUPER_ADMIN' && input.status === 'INACTIVE') {
      throw new Error('Protected Account Error: SUPER_ADMIN account cannot be deactivated');
    }

    return adminUserRepository.updateAdminStatus(id, input.status);
  }

  async resetAdminPassword(id: string, input: ResetAdminPasswordInput) {
    const existing = await adminUserRepository.findAdminById(id);
    if (!existing) {
      throw new Error('Admin account not found');
    }

    const passwordHash = await bcrypt.hash(input.newPassword, 10);
    return adminUserRepository.updateAdminPasswordHash(id, passwordHash);
  }

  async deleteAdmin(id: string) {
    const existing = await adminUserRepository.findAdminById(id);
    if (!existing) {
      throw new Error('Admin account not found');
    }

    if (existing.role === 'SUPER_ADMIN') {
      throw new Error('Protected Account Error: SUPER_ADMIN account cannot be deleted');
    }

    return adminUserRepository.deleteAdmin(id);
  }
}

export const adminUserService = new AdminUserService();
