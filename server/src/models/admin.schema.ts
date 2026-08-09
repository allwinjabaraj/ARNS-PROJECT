import { z } from 'zod';

// Drivers
export const createDriverSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone number must be a 10-digit number'),
  licenseNumber: z.string().min(4, 'License number is required'),
  status: z.enum(['ACTIVE', 'ON_TRIP', 'INACTIVE']).optional().default('ACTIVE'),
});

export const updateDriverSchema = createDriverSchema.partial();

// Cleaners
export const createCleanerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone number must be a 10-digit number'),
  employeeId: z.string().min(3, 'Employee ID is required'),
  status: z.enum(['ACTIVE', 'ON_TRIP', 'INACTIVE']).optional().default('ACTIVE'),
});

export const updateCleanerSchema = createCleanerSchema.partial();

// Buses
export const createBusSchema = z.object({
  busNumber: z.string().min(3, 'Bus number is required (e.g. KA-01-F-1234)'),
  registrationNumber: z.string().min(3, 'Registration number is required'),
  busType: z.enum(['SEATER', 'SLEEPER', 'AC_SEATER', 'AC_SLEEPER', 'LUXURY_MULTI_AXLE']),
  totalCapacity: z.number().int().min(10).max(60),
  layoutConfig: z.object({
    rows: z.number().int().min(4).max(15),
    cols: z.number().int().min(2).max(5),
    decks: z.array(z.enum(['LOWER', 'UPPER'])).default(['LOWER']),
  }).optional(),
});

export const updateBusSchema = createBusSchema.partial();

// Boarding & Dropping Point Item Schemas
export const stopItemSchema = z.object({
  stopName: z.string().min(2, 'Stop name is required'),
  landmark: z.string().optional(),
  offsetMinutes: z.number().int().min(0, 'Offset minutes must be >= 0'),
});

// Routes
export const createRouteSchema = z.object({
  sourceCity: z.string().min(2, 'Source city is required'),
  destinationCity: z.string().min(2, 'Destination city is required'),
  distanceKm: z.number().positive('Distance must be a positive number'),
  estimatedDurationMinutes: z.number().int().positive('Estimated duration in minutes is required'),
  boardingPoints: z.array(stopItemSchema).min(1, 'At least one boarding point is required'),
  droppingPoints: z.array(stopItemSchema).min(1, 'At least one dropping point is required'),
});

export const updateRouteSchema = createRouteSchema.partial();

// Trips
export const createTripSchema = z.object({
  busId: z.string().uuid('Invalid Bus ID format'),
  routeId: z.string().uuid('Invalid Route ID format'),
  driverId: z.string().uuid('Invalid Driver ID format'),
  cleanerId: z.string().uuid('Invalid Cleaner ID format'),
  departureTime: z.string().refine((val) => !isNaN(Date.parse(val)), 'Invalid departure timestamp'),
  arrivalTime: z.string().refine((val) => !isNaN(Date.parse(val)), 'Invalid arrival timestamp'),
  basePrice: z.number().positive('Base price must be greater than 0'),
  status: z.enum(['SCHEDULED', 'ON_GOING', 'COMPLETED', 'CANCELLED']).optional().default('SCHEDULED'),
});

export const updateTripSchema = createTripSchema.partial();

export type CreateDriverInput = z.infer<typeof createDriverSchema>;
export type UpdateDriverInput = z.infer<typeof updateDriverSchema>;
export type CreateCleanerInput = z.infer<typeof createCleanerSchema>;
export type UpdateCleanerInput = z.infer<typeof updateCleanerSchema>;
export type CreateBusInput = z.infer<typeof createBusSchema>;
export type UpdateBusInput = z.infer<typeof updateBusSchema>;
export type CreateRouteInput = z.infer<typeof createRouteSchema>;
export type UpdateRouteInput = z.infer<typeof updateRouteSchema>;
export type CreateTripInput = z.infer<typeof createTripSchema>;
export type UpdateTripInput = z.infer<typeof updateTripSchema>;
