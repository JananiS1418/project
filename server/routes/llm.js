import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as llmController from '../controllers/llmController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/summarize', authMiddleware, limiter, llmController.summarize);

export default router;
