import { Router } from 'express';
import { adminController } from '../controllers/admin.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/rbac.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import {
  createDriverSchema,
  updateDriverSchema,
  createCleanerSchema,
  updateCleanerSchema,
  createBusSchema,
  updateBusSchema,
  createRouteSchema,
  updateRouteSchema,
  createTripSchema,
  updateTripSchema,
} from '../models/admin.schema.js';

const router = Router();

// Protect ALL operational admin routes with Auth + ADMIN/SUPER_ADMIN RBAC
router.use(authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'));

// --- Travel History ---
router.get('/travel-history', (req, res, next) => adminController.getTravelHistory(req, res, next));

// --- Drivers ---
router.get('/drivers', (req, res, next) => adminController.getDrivers(req, res, next));
router.post('/drivers', validateRequest(createDriverSchema), (req, res, next) =>
  adminController.createDriver(req, res, next)
);
router.put('/drivers/:id', validateRequest(updateDriverSchema), (req, res, next) =>
  adminController.updateDriver(req, res, next)
);
router.delete('/drivers/:id', (req, res, next) => adminController.deleteDriver(req, res, next));

// --- Cleaners ---
router.get('/cleaners', (req, res, next) => adminController.getCleaners(req, res, next));
router.post('/cleaners', validateRequest(createCleanerSchema), (req, res, next) =>
  adminController.createCleaner(req, res, next)
);
router.put('/cleaners/:id', validateRequest(updateCleanerSchema), (req, res, next) =>
  adminController.updateCleaner(req, res, next)
);
router.delete('/cleaners/:id', (req, res, next) => adminController.deleteCleaner(req, res, next));

// --- Buses ---
router.get('/buses', (req, res, next) => adminController.getBuses(req, res, next));
router.post('/buses', validateRequest(createBusSchema), (req, res, next) =>
  adminController.createBus(req, res, next)
);
router.put('/buses/:id', validateRequest(updateBusSchema), (req, res, next) =>
  adminController.updateBus(req, res, next)
);
router.delete('/buses/:id', (req, res, next) => adminController.deleteBus(req, res, next));

// --- Routes ---
router.get('/routes', (req, res, next) => adminController.getRoutes(req, res, next));
router.post('/routes', validateRequest(createRouteSchema), (req, res, next) =>
  adminController.createRoute(req, res, next)
);
router.put('/routes/:id', validateRequest(updateRouteSchema), (req, res, next) =>
  adminController.updateRoute(req, res, next)
);
router.delete('/routes/:id', (req, res, next) => adminController.deleteRoute(req, res, next));

// --- Trips ---
router.get('/trips', (req, res, next) => adminController.getTrips(req, res, next));
router.post('/trips', validateRequest(createTripSchema), (req, res, next) =>
  adminController.createTrip(req, res, next)
);
router.put('/trips/:id', validateRequest(updateTripSchema), (req, res, next) =>
  adminController.updateTrip(req, res, next)
);
router.delete('/trips/:id', (req, res, next) => adminController.deleteTrip(req, res, next));

export default router;
