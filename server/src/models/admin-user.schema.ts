import { z } from 'zod';

export const createAdminSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address format'),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone number must be a valid 10-digit number'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
});

export const updateAdminSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').optional(),
  email: z.string().email('Invalid email address format').optional(),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone number must be a valid 10-digit number').optional(),
});

export const resetAdminPasswordSchema = z.object({
  newPassword: z.string().min(6, 'New password must be at least 6 characters long'),
});

export const updateAdminStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE']),
});

export type CreateAdminInput = z.infer<typeof createAdminSchema>;
export type UpdateAdminInput = z.infer<typeof updateAdminSchema>;
export type ResetAdminPasswordInput = z.infer<typeof resetAdminPasswordSchema>;
export type UpdateAdminStatusInput = z.infer<typeof updateAdminStatusSchema>;
