import Fee from '../models/Fee.js';
import User from '../models/User.js';
export const listFees = async (req, res) => {
  const filter = req.user.role === 'student' ? { studentId: req.user._id } : {};
  res.json(await Fee.find(filter).populate('studentId', 'name email rollNo').sort({ dueDate: -1 }));
};
export const createFee = async (req, res) => {
  const { studentId, amount, dueDate, description } = req.body;
  if (!studentId || amount === undefined || !dueDate) return res.status(400).json({ message: 'Student, amount and due date are required.' });
  const student = await User.findOne({ _id: studentId, role: 'student' });
  if (!student) return res.status(404).json({ message: 'Student not found.' });
  res.status(201).json(await Fee.create({ studentId, amount, dueDate, description }));
};
export const payFee = async (req, res) => {
  const fee = await Fee.findByIdAndUpdate(req.params.id, { status: 'Paid', paidAt: new Date() }, { new: true })
    .populate('studentId', 'name email rollNo');
  if (!fee) return res.status(404).json({ message: 'Fee record not found.' });
  res.json(fee);
};

// UPDATE: change amount, due date or description of a fee record.
export const updateFee = async (req, res) => {
  const { amount, dueDate, description } = req.body;
  if (amount !== undefined && (Number.isNaN(Number(amount)) || Number(amount) < 0)) return res.status(400).json({ message: 'Amount must be a positive number.' });
  const fee = await Fee.findByIdAndUpdate(
    req.params.id,
    { ...(amount !== undefined && { amount }), ...(dueDate && { dueDate }), ...(description !== undefined && { description }) },
    { new: true, runValidators: true }
  ).populate('studentId', 'name email rollNo');
  if (!fee) return res.status(404).json({ message: 'Fee record not found.' });
  res.json(fee);
};

// DELETE: remove a fee record.
export const deleteFee = async (req, res) => {
  const fee = await Fee.findByIdAndDelete(req.params.id);
  if (!fee) return res.status(404).json({ message: 'Fee record not found.' });
  res.json({ message: 'Fee record deleted successfully.' });
};
