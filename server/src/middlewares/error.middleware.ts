import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response.utils.js';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error('💥 Internal Server Error Logged:', err);

  const isDev = process.env.NODE_ENV === 'development';
  // Hide internal database stack details in production
  const userMessage = isDev
    ? err.message || 'Internal Server Error'
    : 'An unexpected internal server error occurred. Please try again later.';

  sendError(res, userMessage, isDev ? err.stack : undefined, 500);
};
