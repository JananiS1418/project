import Lesson from '../models/Lesson.js';

export async function createLesson(req, res) {
  try {
    const { title, description, mentorId } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Lesson title is required' });
    }
    const mid = mentorId || req.user._id.toString();
    if (mid !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You can only create lessons for yourself' });
    }
    const lesson = await Lesson.create({
      title: title.trim(),
      description: (description || '').trim(),
      mentorId: req.user._id,
    });
    res.status(201).json({ lesson });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to create lesson' });
  }
}

export async function getLessons(req, res) {
  try {
    const filter = req.user.role === 'mentor' ? { mentorId: req.user._id } : {};
    const lessons = await Lesson.find(filter).populate('mentorId', 'name email').sort({ createdAt: -1 });
    res.json({ lessons });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch lessons' });
  }
}

export async function getLessonById(req, res) {
  try {
    const lesson = await Lesson.findById(req.params.id).populate('mentorId', 'name email');
    if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
    res.json({ lesson });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch lesson' });
  }
}
