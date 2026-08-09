import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.middleware.js';
import { UserRole } from '../constants/roles.js';
import { sendError } from '../utils/response.utils.js';

export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 'Unauthorized request. Authentication missing.', null, 401);
      return;
    }

    if (!allowedRoles.includes(req.user.role as UserRole)) {
      sendError(
        res,
        `Forbidden: Access denied. Requires one of [${allowedRoles.join(', ')}] role.`,
        null,
        403
      );
      return;
    }

    next();
  };
};
