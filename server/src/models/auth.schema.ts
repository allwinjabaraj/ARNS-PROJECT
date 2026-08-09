import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address format'),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone number must be a valid 10-digit number'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  role: z.enum(['PASSENGER', 'ADMIN', 'SUPER_ADMIN']).optional().default('PASSENGER'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address format'),
  password: z.string().min(1, 'Password is required'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
