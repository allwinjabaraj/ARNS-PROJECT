/**
 * ARNS Travels - Centralized Real-World Time Utility (Asia/Kolkata / IST)
 */

export const BUSINESS_TIMEZONE = 'Asia/Kolkata';

/**
 * Get current JS Date object representing real-world time
 */
export const getCurrentDate = (): Date => {
  return new Date();
};

/**
 * Format a Date or ISO string into IST time string (e.g., "18:30:00" or "06:30 PM")
 */
export const formatTimeIST = (dateInput: Date | string | number, format24h: boolean = false): string => {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return 'N/A';

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: BUSINESS_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: format24h ? '2-digit' : undefined,
    hour12: !format24h,
  }).format(date);
};

/**
 * Format a Date or ISO string into IST date string (e.g., "13 Aug 2026")
 */
export const formatDateIST = (dateInput: Date | string | number): string => {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return 'N/A';

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: BUSINESS_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

/**
 * Format Date or ISO string into full IST timestamp (e.g., "13 Aug 2026, 06:30 PM")
 */
export const formatDateTimeIST = (dateInput: Date | string | number): string => {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return 'N/A';

  return `${formatDateIST(date)}, ${formatTimeIST(date)}`;
};

/**
 * Calculate travel duration in minutes between departure and arrival datetimes.
 * Seamlessly handles same-day, overnight, and multi-day journeys.
 */
export const calculateDurationMinutes = (departure: Date | string, arrival: Date | string): number => {
  const dep = new Date(departure);
  const arr = new Date(arrival);

  if (isNaN(dep.getTime()) || isNaN(arr.getTime())) {
    return 0;
  }

  const diffMs = arr.getTime() - dep.getTime();
  return Math.max(0, Math.round(diffMs / (1000 * 60)));
};

/**
 * Format duration minutes into human readable string (e.g., 360 -> "6h 0m", 285 -> "4h 45m")
 */
export const formatDuration = (durationMinutes: number): string => {
  if (durationMinutes <= 0) return '0m';
  const hours = Math.floor(durationMinutes / 60);
  const mins = durationMinutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
};

/**
 * Calculate actual stop time for a trip stop based on departure datetime and offset minutes
 */
export const calculateStopTime = (departureTime: Date | string, offsetMinutes: number): Date => {
  const dep = new Date(departureTime);
  return new Date(dep.getTime() + offsetMinutes * 60 * 1000);
};

/**
 * Determine dynamic real-time trip lifecycle status based on current time
 */
export type TripLifecycleStatus = 'SCHEDULED' | 'BOARDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED';

export const getTripLifecycleStatus = (
  departureTime: Date | string,
  arrivalTime: Date | string,
  dbStatus?: string
): TripLifecycleStatus => {
  if (dbStatus === 'CANCELLED') {
    return 'CANCELLED';
  }

  const now = getCurrentDate().getTime();
  const dep = new Date(departureTime).getTime();
  const arr = new Date(arrivalTime).getTime();

  if (now > arr) {
    return 'COMPLETED';
  }

  if (now >= dep && now <= arr) {
    return 'IN_TRANSIT';
  }

  // Boarding window: 30 minutes before departure
  const boardingWindowStart = dep - 30 * 60 * 1000;
  if (now >= boardingWindowStart && now < dep) {
    return 'BOARDING';
  }

  return 'SCHEDULED';
};

/**
 * Check if a trip has already departed or passed booking cutoff
 */
export const isTripExpired = (departureTime: Date | string, cutoffMinutes: number = 0): boolean => {
  const now = getCurrentDate().getTime();
  const dep = new Date(departureTime).getTime();
  const cutoffMs = cutoffMinutes * 60 * 1000;
  return now >= dep - cutoffMs;
};
