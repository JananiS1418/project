import { Router } from 'express';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Lesson from '../models/Lesson.js';
import Booking from '../models/Booking.js';
import Session from '../models/Session.js';
import Assignment from '../models/Assignment.js';
import AssignmentSubmission from '../models/AssignmentSubmission.js';
import Test from '../models/Test.js';
import TestSubmission from '../models/TestSubmission.js';

const router = Router();

/**
 * POST /api/dev/reset
 * Deletes ALL data (users, students, lessons, bookings, sessions, assignments, tests).
 * Only available when ALLOW_DATA_RESET=1 in .env (use only in development).
 */
router.post('/reset', async (req, res) => {
  if (process.env.ALLOW_DATA_RESET !== '1') {
    return res.status(403).json({ error: 'Data reset is disabled. Set ALLOW_DATA_RESET=1 in server/.env to enable (dev only).' });
  }
  try {
    await TestSubmission.deleteMany({});
    await Test.deleteMany({});
    await AssignmentSubmission.deleteMany({});
    await Assignment.deleteMany({});
    await Session.deleteMany({});
    await Booking.deleteMany({});
    await Student.deleteMany({});
    await Lesson.deleteMany({});
    await User.deleteMany({});
    res.json({ message: 'All data deleted. You can sign up and start fresh.' });
  } catch (err) {
    console.error('Reset error:', err);
    res.status(500).json({ error: err.message || 'Reset failed' });
  }
});

export default router;
