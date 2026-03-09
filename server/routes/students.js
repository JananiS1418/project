import { Router } from 'express';
import * as studentController from '../controllers/studentController.js';
import { authMiddleware } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';

const router = Router();
router.use(authMiddleware, requireRole('parent'));
router.post('/', studentController.createStudent);
router.post('/:id/create-login', studentController.createStudentLogin);
router.get('/', studentController.getStudents);

export default router;
