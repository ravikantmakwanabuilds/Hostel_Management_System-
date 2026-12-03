import User from '../models/User.js';
import Room from '../models/Room.js';
import Fee from '../models/Fee.js';
import Complaint from '../models/Complaint.js';
export const dashboard = async (req, res) => {
  const studentFilter = req.user.role === 'student' ? { _id: req.user._id } : { role: 'student' };
  const [students, rooms, fees, complaints, pendingFees, openComplaints] = await Promise.all([
    User.countDocuments(studentFilter), Room.countDocuments(),
    Fee.countDocuments(req.user.role === 'student' ? { studentId: req.user._id } : {}),
    Complaint.countDocuments(req.user.role === 'student' ? { studentId: req.user._id } : {}),
    Fee.countDocuments({ status: { $in: ['Pending','Overdue'] }, ...(req.user.role === 'student' ? { studentId: req.user._id } : {}) }),
    Complaint.countDocuments({ status: { $ne: 'Resolved' }, ...(req.user.role === 'student' ? { studentId: req.user._id } : {}) })
  ]);
  const allRooms = await Room.find();
  const capacity = allRooms.reduce((n, r) => n + r.capacity, 0);
  const occupied = allRooms.reduce((n, r) => n + r.assignedStudents.length, 0);
  res.json({ students, rooms, fees, complaints, pendingFees, openComplaints, capacity, occupied, availableBeds: Math.max(0, capacity - occupied) });
};
