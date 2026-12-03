import mongoose from 'mongoose';
import Room from '../models/Room.js';
import User from '../models/User.js';
export const listRooms = async (_req, res) => {
  const rooms = await Room.find().populate('assignedStudents', 'name email rollNo').sort({ roomNumber: 1 });
  res.json(rooms);
};
export const createRoom = async (req, res) => {
  const { roomNumber, floor, type, capacity, monthlyRent, facilities } = req.body;
  if (!roomNumber || !capacity || monthlyRent === undefined) return res.status(400).json({ message: 'Room number, capacity and rent are required.' });
  const room = await Room.create({ roomNumber, floor, type, capacity, monthlyRent, facilities });
  res.status(201).json(room);
};
export const allocateStudent = async (req, res) => {
  const { studentId } = req.body;
  if (!mongoose.isValidObjectId(studentId)) return res.status(400).json({ message: 'Valid studentId is required.' });
  const student = await User.findOne({ _id: studentId, role: 'student' });
  if (!student) return res.status(404).json({ message: 'Student not found.' });
  const already = await Room.findOne({ assignedStudents: studentId });
  if (already) return res.status(409).json({ message: `Student is already allocated to room ${already.roomNumber}.` });
  const room = await Room.findOneAndUpdate(
    { _id: req.params.id, $expr: { $lt: [{ $size: '$assignedStudents' }, '$capacity'] } },
    { $addToSet: { assignedStudents: studentId } }, { new: true }
  ).populate('assignedStudents', 'name email rollNo');
  if (!room) return res.status(409).json({ message: 'Room not found or room is full.' });
  res.json(room);
};
export const vacateStudent = async (req, res) => {
  const { studentId } = req.body;
  const room = await Room.findByIdAndUpdate(req.params.id, { $pull: { assignedStudents: studentId } }, { new: true })
    .populate('assignedStudents', 'name email rollNo');
  if (!room) return res.status(404).json({ message: 'Room not found.' });
  res.json(room);
};
export const deleteRoom = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Valid room id is required.' });
  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ message: 'Room not found.' });
  if (room.assignedStudents.length > 0) {
    return res.status(409).json({ message: 'Vacate all students before deleting this room.' });
  }
  await room.deleteOne();
  res.json({ message: 'Room deleted successfully.' });
};
// UPDATE: edit room details. Capacity can never be lower than the number of residents.
export const updateRoom = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Valid room id is required.' });
  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ message: 'Room not found.' });
  const { roomNumber, floor, type, capacity, monthlyRent, facilities } = req.body;
  if (capacity !== undefined && capacity < room.assignedStudents.length) {
    return res.status(409).json({ message: `Capacity cannot be less than the ${room.assignedStudents.length} resident(s) already in this room.` });
  }
  if (roomNumber !== undefined) room.roomNumber = roomNumber;
  if (floor !== undefined) room.floor = floor;
  if (type !== undefined) room.type = type;
  if (capacity !== undefined) room.capacity = capacity;
  if (monthlyRent !== undefined) room.monthlyRent = monthlyRent;
  if (facilities !== undefined) room.facilities = facilities;
  await room.save();
  const updated = await Room.findById(room._id).populate('assignedStudents', 'name email rollNo');
  res.json(updated);
};
