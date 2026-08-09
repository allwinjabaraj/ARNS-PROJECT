import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { sendError } from '../utils/response.utils.js';

export const validateRequest = (schema: ZodSchema, target: 'body' | 'query' = 'body') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const dataToValidate = req.method === 'GET' || target === 'query' ? req.query : req.body;
      const parsed = schema.parse(dataToValidate);
      if (req.method === 'GET' || target === 'query') {
        req.query = parsed as any;
      } else {
        req.body = parsed;
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issues = error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
        sendError(res, `Validation Error: ${issues}`, error.errors, 400);
        return;
      }
      sendError(res, 'Invalid request payload format', error, 400);
    }
  };
};
