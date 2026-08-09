import { z } from 'zod';

export const passengerDetailSchema = z.object({
  seatId: z.string().uuid('Invalid Seat ID'),
  passengerName: z.string().min(2, 'Passenger name must be at least 2 characters'),
  age: z.number().int().min(1, 'Age must be at least 1').max(120, 'Age must be realistic'),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
});

export const createBookingSchema = z.object({
  tripId: z.string().uuid('Invalid Trip ID'),
  boardingPointId: z.string().uuid('Invalid Boarding Point ID'),
  droppingPointId: z.string().uuid('Invalid Dropping Point ID'),
  seatIds: z.array(z.string().uuid()).min(1, 'Select at least one seat'),
  passengers: z.array(passengerDetailSchema).min(1, 'Passenger details required'),
  paymentSimulation: z.enum(['SUCCESS', 'FAILURE']).default('SUCCESS'),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type PassengerDetailInput = z.infer<typeof passengerDetailSchema>;
