import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service.js';
import { sendSuccess, sendError } from '../utils/response.utils.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';
import { envConfig } from '../config/env.config.js';

export class AuthController {
  private getAuthCookieOptions() {
    return {
      httpOnly: true,
      secure: envConfig.isProduction,
      sameSite: envConfig.cookieSameSite,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    };
  }

  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { user, token } = await authService.register(req.body);

      // Set HTTP-only Cookie for security
      res.cookie('token', token, this.getAuthCookieOptions());

      sendSuccess(res, 'User registered successfully', { user, token }, 201);
    } catch (error: any) {
      if (error.message?.includes('already exists')) {
        sendError(res, error.message, null, 409);
        return;
      }
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { user, token } = await authService.login(req.body);

      // Set HTTP-only Cookie for security
      res.cookie('token', token, this.getAuthCookieOptions());

      sendSuccess(res, 'Logged in successfully', { user, token });
    } catch (error: any) {
      if (
        error.message?.includes('Invalid email') ||
        error.message?.includes('password') ||
        error.message?.includes('deactivated')
      ) {
        sendError(res, error.message, null, 401);
        return;
      }
      sendError(res, error.message || 'Login failed', null, 400);
    }
  }

  async logout(_req: Request, res: Response): Promise<void> {
    res.clearCookie('token', {
      httpOnly: true,
      secure: envConfig.isProduction,
      sameSite: envConfig.cookieSameSite,
    });
    sendSuccess(res, 'Logged out successfully');
  }

  async me(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user?.userId) {
        sendError(res, 'Unauthenticated', null, 401);
        return;
      }
      const user = await authService.getCurrentUser(req.user.userId);
      sendSuccess(res, 'Current user retrieved', { user });
    } catch (error: any) {
      if (error.message?.includes('deactivated') || error.message?.includes('not found')) {
        sendError(res, error.message, null, 401);
        return;
      }
      next(error);
    }
  }
}

export const authController = new AuthController();
