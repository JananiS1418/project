import Session from '../models/Session.js';
import Lesson from '../models/Lesson.js';

export async function createSession(req, res) {
  try {
    const { lessonId, date, topic, summary } = req.body;
    if (!lessonId || !date || !topic || !topic.trim()) {
      return res.status(400).json({ error: 'lessonId, date and topic are required' });
    }
    const lesson = await Lesson.findOne({ _id: lessonId, mentorId: req.user._id });
    if (!lesson) return res.status(403).json({ error: 'Lesson not found or you are not the mentor' });
    const session = await Session.create({
      lessonId,
      date: new Date(date),
      topic: topic.trim(),
      summary: (summary || '').trim(),
    });
    await session.populate('lessonId');
    res.status(201).json({ session });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to create session' });
  }
}

export async function getSessionsByLesson(req, res) {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
    const sessions = await Session.find({ lessonId: req.params.id }).sort({ date: 1 });
    res.json({ lesson, sessions });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch sessions' });
  }
}
