import { Router } from 'express';
import * as lessonController from '../controllers/lessonController.js';
import * as sessionController from '../controllers/sessionController.js';
import * as assignmentController from '../controllers/assignmentController.js';
import * as testController from '../controllers/testController.js';
import { authMiddleware } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';

const router = Router();
router.use(authMiddleware);
router.post('/', requireRole('mentor'), lessonController.createLesson);
router.get('/', lessonController.getLessons);
router.get('/:id', lessonController.getLessonById);
router.get('/:id/sessions', sessionController.getSessionsByLesson);
router.get('/:id/assignments', assignmentController.getAssignmentsByLesson);
router.get('/:id/tests', testController.getTestsByLesson);

export default router;
