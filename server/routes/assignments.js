import { Router } from 'express';
import * as assignmentController from '../controllers/assignmentController.js';
import { authMiddleware } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';

const router = Router();

router.get('/my', authMiddleware, requireRole('student'), assignmentController.getMyAssignments);
router.post('/', authMiddleware, requireRole('mentor'), assignmentController.createAssignment);
router.post('/:id/submit', authMiddleware, requireRole('student'), assignmentController.submitAssignment);
router.get('/:id/submissions', authMiddleware, requireRole('mentor'), assignmentController.getSubmissions);
router.patch('/:id/marks', authMiddleware, requireRole('mentor'), assignmentController.setMarks);

export default router;
