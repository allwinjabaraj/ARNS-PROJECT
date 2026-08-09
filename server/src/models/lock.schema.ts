import { z } from 'zod';

export const holdSeatsSchema = z.object({
  tripId: z.string().uuid('Invalid Trip ID'),
  seatIds: z.array(z.string().uuid()).min(1, 'Select at least one seat to lock'),
});

export const releaseSeatsSchema = z.object({
  tripId: z.string().uuid('Invalid Trip ID'),
  seatIds: z.array(z.string().uuid()).optional(),
});

export type HoldSeatsInput = z.infer<typeof holdSeatsSchema>;
export type ReleaseSeatsInput = z.infer<typeof releaseSeatsSchema>;
