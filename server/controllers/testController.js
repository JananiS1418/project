import Test from '../models/Test.js';
import TestSubmission from '../models/TestSubmission.js';
import Lesson from '../models/Lesson.js';
import Student from '../models/Student.js';
import Booking from '../models/Booking.js';

/** Student: list tests for lessons I am booked into */
export async function getMyTests(req, res) {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) return res.json({ tests: [] });
    const myBookings = await Booking.find({ studentId: student._id }).distinct('lessonId');
    const tests = await Test.find({ lessonId: { $in: myBookings } })
      .populate('lessonId', 'title')
      .sort({ createdAt: -1 });
    const submissions = await TestSubmission.find({ studentId: student._id }).lean();
    const byTest = {};
    submissions.forEach((s) => { byTest[s.testId.toString()] = s; });
    const list = tests.map((t) => {
      const out = t.toObject();
      delete out.questions?.forEach;
      out.questions = t.questions?.map((q) => ({ question: q.question, options: q.options })) || [];
      out.submission = byTest[t._id.toString()] || null;
      return out;
    });
    res.json({ tests: list });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch tests' });
  }
}

export async function createTest(req, res) {
  try {
    const { lessonId, title, questions, durationMinutes } = req.body;
    if (!lessonId || !title || !title.trim() || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: 'lessonId, title and questions array are required' });
    }
    const lesson = await Lesson.findOne({ _id: lessonId, mentorId: req.user._id });
    if (!lesson) return res.status(403).json({ error: 'Lesson not found or you are not the mentor' });
    const test = await Test.create({
      lessonId,
      mentorId: req.user._id,
      title: title.trim(),
      questions: questions.map((q) => ({
        question: q.question?.trim() || '',
        options: Array.isArray(q.options) ? q.options : [],
        correctIndex: Number(q.correctIndex),
      })),
      durationMinutes: Number(durationMinutes) || 30,
    });
    await test.populate('lessonId');
    res.status(201).json({ test });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to create test' });
  }
}

export async function getTestsByLesson(req, res) {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
    const tests = await Test.find({ lessonId: req.params.id }).sort({ createdAt: -1 });
    res.json({ lesson, tests });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch tests' });
  }
}

export async function getTestById(req, res) {
  try {
    const test = await Test.findById(req.params.id).populate('lessonId');
    if (!test) return res.status(404).json({ error: 'Test not found' });
    const out = test.toObject();
    const isMentor = req.user.role === 'mentor' && req.user._id.toString() === (test.mentorId?._id || test.mentorId)?.toString();
    if (!isMentor && out.questions) {
      out.questions = test.questions.map((q) => ({
        question: q.question,
        options: q.options,
      }));
    }
    res.json({ test: out });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch test' });
  }
}

export async function submitTest(req, res) {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) return res.status(403).json({ error: 'Student profile not found' });
    const { id } = req.params;
    const { answers } = req.body;
    const test = await Test.findById(id);
    if (!test) return res.status(404).json({ error: 'Test not found' });
    const existing = await TestSubmission.findOne({ testId: id, studentId: student._id });
    if (existing) return res.status(409).json({ error: 'Already submitted' });
    let score = 0;
    const normalizedAnswers = Array.isArray(answers) ? answers : [];
    test.questions.forEach((q, i) => {
      const a = normalizedAnswers.find((x) => x.questionIndex === i);
      if (a && Number(a.selectedIndex) === q.correctIndex) score += 1;
    });
    const submission = await TestSubmission.create({
      testId: id,
      studentId: student._id,
      answers: normalizedAnswers,
      score,
    });
    await submission.populate(['testId', 'studentId']);
    res.status(201).json({ submission, totalQuestions: test.questions.length, score });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to submit' });
  }
}

export async function getTestSubmissions(req, res) {
  try {
    const test = await Test.findOne({ _id: req.params.id, mentorId: req.user._id });
    if (!test) return res.status(404).json({ error: 'Test not found' });
    const submissions = await TestSubmission.find({ testId: req.params.id })
      .populate('studentId')
      .sort({ submittedAt: -1 });
    res.json({ test, submissions });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch submissions' });
  }
}
