export const ROLES = {
  PASSENGER: 'PASSENGER',
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
} as const;

export type UserRole = typeof ROLES[keyof typeof ROLES];
