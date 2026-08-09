import { z } from 'zod';

export const updateProfileSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone number must be a 10-digit number'),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
