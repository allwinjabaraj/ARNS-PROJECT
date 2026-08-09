import { z } from 'zod';

export const searchTripsSchema = z.object({
  sourceCity: z.string().min(1, 'Source city is required'),
  destinationCity: z.string().min(1, 'Destination city is required'),
  date: z.string().optional(), // YYYY-MM-DD format
  busType: z.enum(['ALL', 'SEATER', 'SLEEPER', 'AC_SEATER', 'AC_SLEEPER', 'LUXURY_MULTI_AXLE']).optional().default('ALL'),
  departureWindow: z.enum(['ALL', 'MORNING', 'AFTERNOON', 'EVENING', 'NIGHT']).optional().default('ALL'),
});

export type SearchTripsInput = z.infer<typeof searchTripsSchema>;
