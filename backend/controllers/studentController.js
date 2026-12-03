import mongoose from 'mongoose';
import User from '../models/User.js';
import Room from '../models/Room.js';
import Fee from '../models/Fee.js';
import Complaint from '../models/Complaint.js';

export const listStudents = async (_req, res) => {
  const students = await User.find({ role: 'student' }).select('-password').sort({ createdAt: -1 });
  res.json(students);
};

export const createStudent = async (req, res) => {
  const { name, email, password, phone, rollNo, course } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required.' });
  if (password.length < 8) return res.status(400).json({ message: 'Password must contain at least 8 characters.' });
  const student = await User.create({ name, email, password, phone, rollNo, course, role: 'student' });
  res.status(201).json({ id: student._id, name, email, phone, rollNo, course, role: 'student' });
};

// UPDATE: edit student details. Password is optional (leave empty to keep the old one).
export const updateStudent = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Valid student id is required.' });
  const student = await User.findOne({ _id: req.params.id, role: 'student' });
  if (!student) return res.status(404).json({ message: 'Student not found.' });
  const { name, email, phone, rollNo, course, password } = req.body;
  if (name !== undefined) student.name = name;
  if (email !== undefined) student.email = email;
  if (phone !== undefined) student.phone = phone;
  if (rollNo !== undefined) student.rollNo = rollNo;
  if (course !== undefined) student.course = course;
  if (password) {
    if (password.length < 8) return res.status(400).json({ message: 'Password must contain at least 8 characters.' });
    student.password = password; // hashed by the pre-save hook in models/User.js
  }
  await student.save();
  res.json({ id: student._id, name: student.name, email: student.email, phone: student.phone, rollNo: student.rollNo, course: student.course, role: student.role });
};

// DELETE: remove the student and clean up everything that belongs to the student.
export const deleteStudent = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Valid student id is required.' });
  const student = await User.findOne({ _id: req.params.id, role: 'student' });
  if (!student) return res.status(404).json({ message: 'Student not found.' });
  await Room.updateMany({ assignedStudents: student._id }, { $pull: { assignedStudents: student._id } });
  await Promise.all([Fee.deleteMany({ studentId: student._id }), Complaint.deleteMany({ studentId: student._id })]);
  await student.deleteOne();
  res.json({ message: 'Student deleted successfully.' });
};
