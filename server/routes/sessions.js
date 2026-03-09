import { Router } from 'express';
import * as sessionController from '../controllers/sessionController.js';
import { authMiddleware } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';

const router = Router();
router.use(authMiddleware, requireRole('mentor'));
router.post('/', sessionController.createSession);

export default router;
