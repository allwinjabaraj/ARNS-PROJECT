import { Router } from 'express';
import authRoutes from './auth.routes.js';
import adminRoutes from './admin.routes.js';
import adminUserRoutes from './admin-user.routes.js';
import tripPublicRoutes from './trip-public.routes.js';
import lockRoutes from './lock.routes.js';
import bookingRoutes from './booking.routes.js';
import passengerRoutes from './passenger.routes.js';
import analyticsRoutes from './analytics.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/admin/admins', adminUserRoutes);
router.use('/admin', adminRoutes);
router.use('/admin', analyticsRoutes);
router.use('/trips', tripPublicRoutes);
router.use('/locks', lockRoutes);
router.use('/bookings', bookingRoutes);
router.use('/passenger', passengerRoutes);

export default router;
