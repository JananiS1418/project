import { Router } from 'express';
import * as testController from '../controllers/testController.js';
import { authMiddleware } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';

const router = Router();

router.get('/my', authMiddleware, requireRole('student'), testController.getMyTests);
router.post('/', authMiddleware, requireRole('mentor'), testController.createTest);
router.get('/:id', authMiddleware, testController.getTestById);
router.post('/:id/submit', authMiddleware, requireRole('student'), testController.submitTest);
router.get('/:id/submissions', authMiddleware, requireRole('mentor'), testController.getTestSubmissions);

export default router;
