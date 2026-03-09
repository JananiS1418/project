import Booking from '../models/Booking.js';
import Student from '../models/Student.js';
import Lesson from '../models/Lesson.js';

export async function createBooking(req, res) {
  try {
    const { studentId, lessonId } = req.body;
    if (!studentId || !lessonId) {
      return res.status(400).json({ error: 'studentId and lessonId are required' });
    }
    const student = await Student.findOne({ _id: studentId, parentId: req.user._id });
    if (!student) return res.status(403).json({ error: 'Student not found or not under your account' });
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
    const existing = await Booking.findOne({ studentId, lessonId });
    if (existing) return res.status(409).json({ error: 'Student already booked for this lesson' });
    const booking = await Booking.create({ studentId, lessonId });
    await booking.populate(['studentId', 'lessonId']);
    res.status(201).json({ booking });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to create booking' });
  }
}

export async function getBookings(req, res) {
  try {
    let filter = {};
    if (req.user.role === 'parent') {
      const myStudents = await Student.find({ parentId: req.user._id }).distinct('_id');
      filter = { studentId: { $in: myStudents } };
    } else if (req.user.role === 'mentor') {
      const myLessons = await Lesson.find({ mentorId: req.user._id }).distinct('_id');
      filter = { lessonId: { $in: myLessons } };
    } else if (req.user.role === 'student') {
      const me = await Student.findOne({ userId: req.user._id });
      if (!me) return res.json({ bookings: [] });
      filter = { studentId: me._id };
    }
    const bookings = await Booking.find(filter)
      .populate('studentId')
      .populate('lessonId')
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch bookings' });
  }
}
