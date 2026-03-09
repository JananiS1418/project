import Assignment from '../models/Assignment.js';
import AssignmentSubmission from '../models/AssignmentSubmission.js';
import Lesson from '../models/Lesson.js';
import Booking from '../models/Booking.js';
import Student from '../models/Student.js';

/** Student: list assignments for lessons I am booked into */
export async function getMyAssignments(req, res) {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) return res.json({ assignments: [] });
    const myBookings = await Booking.find({ studentId: student._id }).distinct('lessonId');
    const assignments = await Assignment.find({ lessonId: { $in: myBookings } })
      .populate('lessonId', 'title')
      .sort({ dueDate: 1 });
    const submissions = await AssignmentSubmission.find({ studentId: student._id }).lean();
    const byAssignment = {};
    submissions.forEach((s) => { byAssignment[s.assignmentId.toString()] = s; });
    const list = assignments.map((a) => ({
      ...a.toObject(),
      submission: byAssignment[a._id.toString()] || null,
    }));
    res.json({ assignments: list });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch assignments' });
  }
}

export async function createAssignment(req, res) {
  try {
    const { lessonId, title, description, dueDate } = req.body;
    if (!lessonId || !title || !title.trim() || !dueDate) {
      return res.status(400).json({ error: 'lessonId, title and dueDate are required' });
    }
    const lesson = await Lesson.findOne({ _id: lessonId, mentorId: req.user._id });
    if (!lesson) return res.status(403).json({ error: 'Lesson not found or you are not the mentor' });
    const assignment = await Assignment.create({
      lessonId,
      mentorId: req.user._id,
      title: title.trim(),
      description: (description || '').trim(),
      dueDate: new Date(dueDate),
    });
    await assignment.populate('lessonId');
    res.status(201).json({ assignment });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to create assignment' });
  }
}

export async function getAssignmentsByLesson(req, res) {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
    const assignments = await Assignment.find({ lessonId: req.params.id }).sort({ dueDate: 1 });
    res.json({ lesson, assignments });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch assignments' });
  }
}

export async function submitAssignment(req, res) {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) return res.status(403).json({ error: 'Student profile not found' });
    const { id } = req.params;
    const { content } = req.body;
    const assignment = await Assignment.findById(id);
    if (!assignment) return res.status(404).json({ error: 'Assignment not found' });
    const existing = await AssignmentSubmission.findOne({ assignmentId: id, studentId: student._id });
    if (existing) return res.status(409).json({ error: 'Already submitted' });
    const submission = await AssignmentSubmission.create({
      assignmentId: id,
      studentId: student._id,
      content: (content || '').trim(),
    });
    await submission.populate(['assignmentId', 'studentId']);
    res.status(201).json({ submission });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to submit' });
  }
}

export async function getSubmissions(req, res) {
  try {
    const assignment = await Assignment.findOne({ _id: req.params.id, mentorId: req.user._id });
    if (!assignment) return res.status(404).json({ error: 'Assignment not found' });
    const submissions = await AssignmentSubmission.find({ assignmentId: req.params.id })
      .populate('studentId')
      .sort({ submittedAt: -1 });
    res.json({ assignment, submissions });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch submissions' });
  }
}

export async function setMarks(req, res) {
  try {
    const assignment = await Assignment.findOne({ _id: req.params.id, mentorId: req.user._id });
    if (!assignment) return res.status(404).json({ error: 'Assignment not found' });
    const { submissionId, marks, feedback } = req.body;
    const sub = await AssignmentSubmission.findOne({
      _id: submissionId,
      assignmentId: req.params.id,
    });
    if (!sub) return res.status(404).json({ error: 'Submission not found' });
    if (marks !== undefined) sub.marks = marks;
    if (feedback !== undefined) sub.feedback = feedback;
    await sub.save();
    await sub.populate('studentId');
    res.json({ submission: sub });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to update' });
  }
}
