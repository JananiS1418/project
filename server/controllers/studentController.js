import Student from '../models/Student.js';
import User from '../models/User.js';

export async function createStudent(req, res) {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Student name is required' });
    }
    const student = await Student.create({
      name: name.trim(),
      parentId: req.user._id,
    });
    res.status(201).json({ student });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to create student' });
  }
}

/** Create login credentials for an existing student (parent only). Student can then login with JWT. */
export async function createStudentLogin(req, res) {
  try {
    const { id } = req.params;
    const { email, password } = req.body;
    if (!email || !password || password.length < 6) {
      return res.status(400).json({ error: 'Email and password (min 6 chars) are required' });
    }
    const student = await Student.findOne({ _id: id, parentId: req.user._id });
    if (!student) return res.status(404).json({ error: 'Student not found' });
    if (student.userId) return res.status(409).json({ error: 'This student already has a login' });
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) return res.status(409).json({ error: 'Email already registered' });
    const user = await User.create({
      email: email.toLowerCase().trim(),
      password,
      name: student.name,
      role: 'student',
    });
    student.userId = user._id;
    await student.save();
    const u = user.toObject();
    delete u.password;
    res.status(201).json({ user: u, student, message: 'Student can now login with this email and password' });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to create student login' });
  }
}

export async function getStudents(req, res) {
  try {
    const students = await Student.find({ parentId: req.user._id }).sort({ createdAt: -1 });
    res.json({ students });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch students' });
  }
}
