import mongoose from 'mongoose';
import Inquiry from '../models/Inquiry.js';

const ROOM_TYPES = ['Single', 'Double', 'Triple', 'Dormitory', 'Not sure'];
const STATUSES = ['New', 'Contacted', 'Admitted', 'Closed'];

// PUBLIC: a visitor sends an enquiry from the website
export const createInquiry = async (req, res) => {
  const { name, phone, email, course, roomType, message } = req.body;
  if (!name || !String(name).trim()) return res.status(400).json({ message: 'Please enter your name.' });
  if (!phone || !/^[0-9+\-\s]{7,15}$/.test(String(phone).trim())) return res.status(400).json({ message: 'Please enter a valid phone number.' });
  if (roomType && !ROOM_TYPES.includes(roomType)) return res.status(400).json({ message: 'Invalid room type.' });
  if (email && !/^\S+@\S+\.\S+$/.test(String(email).trim())) return res.status(400).json({ message: 'Please enter a valid email address.' });
  await Inquiry.create({ name, phone, email, course, roomType, message });
  res.status(201).json({ message: 'Thank you! Your enquiry was received. We will contact you soon.' });
};

// STAFF
export const listInquiries = async (_req, res) => {
  res.json(await Inquiry.find().sort({ createdAt: -1 }));
};

export const updateInquiry = async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status.' });
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id supplied.' });
  const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
  if (!inquiry) return res.status(404).json({ message: 'Enquiry not found.' });
  res.json(inquiry);
};

export const deleteInquiry = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id supplied.' });
  const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
  if (!inquiry) return res.status(404).json({ message: 'Enquiry not found.' });
  res.json({ message: 'Enquiry deleted.' });
};
