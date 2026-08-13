/**
 * ARNS Travels - Client Centralized Real-World Time Utility (Asia/Kolkata / IST)
 */

export const BUSINESS_TIMEZONE = 'Asia/Kolkata';

export const getCurrentDate = (): Date => {
  return new Date();
};

export const formatLiveClockIST = (date: Date): string => {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: BUSINESS_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
};

export const formatTimeIST = (dateInput: Date | string | number, hour12: boolean = true): string => {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return 'N/A';

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: BUSINESS_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12,
  }).format(date);
};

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

export const formatDateTimeIST = (dateInput: Date | string | number): string => {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return 'N/A';

  return `${formatDateIST(date)}, ${formatTimeIST(date)}`;
};

export const calculateDurationMinutes = (departure: Date | string, arrival: Date | string): number => {
  const dep = new Date(departure);
  const arr = new Date(arrival);

  if (isNaN(dep.getTime()) || isNaN(arr.getTime())) {
    return 0;
  }

  const diffMs = arr.getTime() - dep.getTime();
  return Math.max(0, Math.round(diffMs / (1000 * 60)));
};

export const formatDuration = (durationMinutes: number): string => {
  if (durationMinutes <= 0) return '0m';
  const hours = Math.floor(durationMinutes / 60);
  const mins = durationMinutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
};

export const calculateStopTime = (departureTime: Date | string, offsetMinutes: number): Date => {
  const dep = new Date(departureTime);
  return new Date(dep.getTime() + offsetMinutes * 60 * 1000);
};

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

  const boardingWindowStart = dep - 30 * 60 * 1000;
  if (now >= boardingWindowStart && now < dep) {
    return 'BOARDING';
  }

  return 'SCHEDULED';
};

export const isTripExpired = (departureTime: Date | string): boolean => {
  const now = getCurrentDate().getTime();
  const dep = new Date(departureTime).getTime();
  return now >= dep;
};
