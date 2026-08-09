import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { userRepository } from '../repositories/user.repository.js';
import { RegisterInput, LoginInput } from '../models/auth.schema.js';
import { envConfig } from '../config/env.config.js';
import { UserRole, ROLES } from '../constants/roles.js';

export class AuthService {
  async register(input: RegisterInput) {
    // 1. Check existing email or phone
    const existingEmail = await userRepository.findByEmail(input.email);
    if (existingEmail) {
      throw new Error('An account with this email address already exists');
    }

    const existingPhone = await userRepository.findByPhone(input.phone);
    if (existingPhone) {
      throw new Error('An account with this phone number already exists');
    }

    // 2. Hash password
    const passwordHash = await bcrypt.hash(input.password, 10);

    // 3. Create User - ALWAYS force role = PASSENGER for public registration
    const user = await userRepository.createUser({
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      passwordHash,
      role: ROLES.PASSENGER, // Security: Never trust client-provided role
    });

    // 4. Generate JWT Token
    const token = this.generateToken(user.id, user.email, user.role as UserRole);

    return { user, token };
  }

  async login(input: LoginInput) {
    // 1. Verify user existence
    const user = await userRepository.findByEmail(input.email);
    if (!user) {
      throw new Error('Invalid email address or password');
    }

    // 2. Verify account activation status
    if (user.status === 'INACTIVE') {
      throw new Error('Your account has been deactivated. Please contact Super Admin.');
    }

    // 3. Verify password match
    const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid email address or password');
    }

    // 4. Generate JWT Token
    const token = this.generateToken(user.id, user.email, user.role as UserRole);

    const safeUser = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt,
    };

    return { user: safeUser, token };
  }

  async getCurrentUser(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw new Error('User not found');
    if (user.status === 'INACTIVE') throw new Error('Your account has been deactivated');
    return user;
  }

  generateToken(userId: string, email: string, role: UserRole): string {
    return jwt.sign({ userId, email, role }, envConfig.jwtSecret, {
      expiresIn: '7d',
    });
  }

  verifyToken(token: string) {
    return jwt.verify(token, envConfig.jwtSecret) as {
      userId: string;
      email: string;
      role: UserRole;
    };
  }
}

export const authService = new AuthService();
