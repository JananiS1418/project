import { Router } from 'express';
import * as bookingController from '../controllers/bookingController.js';
import { authMiddleware } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';

const router = Router();
router.use(authMiddleware, requireRole('parent', 'mentor', 'student'));
router.post('/', requireRole('parent'), bookingController.createBooking);
router.get('/', bookingController.getBookings);

export default router;
