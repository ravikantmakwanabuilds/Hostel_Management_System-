import jwt from 'jsonwebtoken';
import User from '../models/User.js';
const makeToken = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1d' });
export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) return res.status(401).json({ message: 'Incorrect email or password.' });
  res.json({ token: makeToken(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role, rollNo: user.rollNo } });
};
export const register = async (req, res) => {
  const { name, email, password, role, phone, rollNo, course } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required.' });
  if (password.length < 8) return res.status(400).json({ message: 'Password must contain at least 8 characters.' });
  const newRole = role || 'student';
  if (!['admin', 'warden', 'student'].includes(newRole)) return res.status(400).json({ message: 'Invalid role.' });
  // Only an admin may create admin or warden accounts (a warden can create students only).
  if (newRole !== 'student' && req.user.role !== 'admin') return res.status(403).json({ message: 'Only an admin can create admin or warden accounts.' });
  const user = await User.create({ name, email, password, role: newRole, phone, rollNo, course });
  res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, rollNo: user.rollNo } });
};
export const me = async (req, res) => res.json({ user: req.user });
