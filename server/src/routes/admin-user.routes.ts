import { Router } from 'express';
import { adminUserController } from '../controllers/admin-user.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/rbac.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import {
  createAdminSchema,
  updateAdminSchema,
  resetAdminPasswordSchema,
  updateAdminStatusSchema,
} from '../models/admin-user.schema.js';

const router = Router();

// Protect ALL Admin Management routes with Auth + SUPER_ADMIN RBAC
router.use(authenticateToken, requireRole('SUPER_ADMIN'));

router.get('/', (req, res, next) => adminUserController.getAdmins(req, res, next));

router.post('/', validateRequest(createAdminSchema), (req, res, next) =>
  adminUserController.createAdmin(req, res, next)
);

router.get('/:id', (req, res, next) => adminUserController.getAdminById(req, res, next));

router.put('/:id', validateRequest(updateAdminSchema), (req, res, next) =>
  adminUserController.updateAdmin(req, res, next)
);

router.patch('/:id/status', validateRequest(updateAdminStatusSchema), (req, res, next) =>
  adminUserController.updateAdminStatus(req, res, next)
);

router.post('/:id/reset-password', validateRequest(resetAdminPasswordSchema), (req, res, next) =>
  adminUserController.resetAdminPassword(req, res, next)
);

router.delete('/:id', (req, res, next) => adminUserController.deleteAdmin(req, res, next));

export default router;
