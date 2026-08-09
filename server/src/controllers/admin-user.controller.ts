import { Response, NextFunction } from 'express';
import { adminUserService } from '../services/admin-user.service.js';
import { sendSuccess } from '../utils/response.utils.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';

export class AdminUserController {
  async getAdmins(_req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const admins = await adminUserService.getAllAdmins();
      sendSuccess(res, 'Admin accounts retrieved successfully', admins);
    } catch (error) {
      next(error);
    }
  }

  async getAdminById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const admin = await adminUserService.getAdminById(id);
      sendSuccess(res, 'Admin details retrieved successfully', admin);
    } catch (error) {
      next(error);
    }
  }

  async createAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const newAdmin = await adminUserService.createAdmin(req.body);
      sendSuccess(res, 'New ADMIN account created successfully', newAdmin, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updatedAdmin = await adminUserService.updateAdmin(id, req.body);
      sendSuccess(res, 'Admin details updated successfully', updatedAdmin);
    } catch (error) {
      next(error);
    }
  }

  async updateAdminStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updatedAdmin = await adminUserService.updateAdminStatus(id, req.body);
      sendSuccess(res, `Admin account status updated to ${updatedAdmin.status}`, updatedAdmin);
    } catch (error) {
      next(error);
    }
  }

  async resetAdminPassword(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await adminUserService.resetAdminPassword(id, req.body);
      sendSuccess(res, 'Admin password reset successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await adminUserService.deleteAdmin(id);
      sendSuccess(res, 'Admin account deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

export const adminUserController = new AdminUserController();
