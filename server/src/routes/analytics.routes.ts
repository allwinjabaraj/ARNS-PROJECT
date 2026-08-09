import { Router } from 'express';
import { analyticsController } from '../controllers/analytics.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/rbac.middleware.js';

const router = Router();

// Public live tracking simulation route
router.get('/tracking/:tripId', (req, res, next) =>
  analyticsController.getTrackingSimulation(req, res, next)
);

// Admin-only analytics route (accessible by ADMIN and SUPER_ADMIN)
router.get('/analytics', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), (req, res, next) =>
  analyticsController.getAnalytics(req, res, next)
);

export default router;
