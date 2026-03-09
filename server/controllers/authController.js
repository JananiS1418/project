import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import { sendVerificationEmail } from '../utils/email.js';

const cookieName = process.env.JWT_COOKIE_NAME || 'mentor_token';
const maxAgeDays = Number(process.env.JWT_COOKIE_MAX_AGE_DAYS) || 7;
const maxAgeMs = maxAgeDays * 24 * 60 * 60 * 1000;

function setTokenCookie(res, token) {
  res.cookie(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: maxAgeMs,
    path: '/',
  });
}

function clearTokenCookie(res) {
  res.clearCookie(cookieName, { path: '/' });
}

export async function signup(req, res) {
  try {
    const { email, password, name, role } = req.body;
    if (!email || !password || !name || !role) {
      return res.status(400).json({ error: 'Email, password, name and role are required' });
    }
    if (!['parent', 'mentor'].includes(role)) {
      return res.status(400).json({ error: 'Only parent or mentor can sign up. Students are created by parents.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const token24 = crypto.randomBytes(32).toString('hex');
    const user = await User.create({
      email: email.toLowerCase().trim(),
      password,
      name: name.trim(),
      role,
      emailVerificationToken: crypto.createHash('sha256').update(token24).digest('hex'),
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const verificationToken = user._id.toString() + '.' + token24;
    await sendVerificationEmail(user.email, verificationToken);

    const jwtToken = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: `${maxAgeDays}d` }
    );
    setTokenCookie(res, jwtToken);
    const u = user.toObject();
    delete u.password;
    delete u.emailVerificationToken;
    delete u.emailVerificationExpires;
    res.status(201).json({ user: u, message: 'Signup successful. Please verify your email.' });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Signup failed' });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    // All roles (parent, mentor, student) can login with JWT
    const jwtToken = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: `${maxAgeDays}d` }
    );
    setTokenCookie(res, jwtToken);
    const u = user.toObject();
    delete u.password;
    res.json({ user: u });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Login failed' });
  }
}

export async function getMe(req, res) {
  try {
    const user = await User.findById(req.user._id).select('-password -emailVerificationToken -emailVerificationExpires');
    if (!user) return res.status(404).json({ error: 'User not found' });
    const payload = { user: user.toObject() };
    if (user.role === 'student') {
      const Student = (await import('../models/Student.js')).default;
      const studentProfile = await Student.findOne({ userId: user._id }).lean();
      payload.studentProfile = studentProfile || null;
    }
    res.json(payload);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to get profile' });
  }
}

export async function logout(req, res) {
  clearTokenCookie(res);
  res.json({ message: 'Logged out' });
}

export async function verifyEmail(req, res) {
  try {
    const { token } = req.query;
    if (!token || typeof token !== 'string') {
      return res.status(400).json({ error: 'Verification token required' });
    }
    const [userId, raw] = token.split('.');
    if (!userId || !raw) return res.status(400).json({ error: 'Invalid token format' });
    const hashed = crypto.createHash('sha256').update(raw).digest('hex');
    const user = await User.findOne({
      _id: userId,
      emailVerificationToken: hashed,
      emailVerificationExpires: { $gt: new Date() },
    }).select('+emailVerificationToken +emailVerificationExpires');
    if (!user) return res.status(400).json({ error: 'Invalid or expired verification link' });
    user.emailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();
    res.json({ message: 'Email verified successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Verification failed' });
  }
}
