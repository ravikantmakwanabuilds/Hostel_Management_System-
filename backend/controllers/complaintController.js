import Complaint from '../models/Complaint.js';
export const listComplaints = async (req, res) => {
  const filter = req.user.role === 'student' ? { studentId: req.user._id } : {};
  res.json(await Complaint.find(filter).populate('studentId', 'name email rollNo').sort({ createdAt: -1 }));
};
export const createComplaint = async (req, res) => {
  const { title, description, category } = req.body;
  if (!title || !description) return res.status(400).json({ message: 'Title and description are required.' });
  res.status(201).json(await Complaint.create({ studentId: req.user._id, title, description, category }));
};
export const updateComplaint = async (req, res) => {
  const { status, response } = req.body;
  const allowed = ['Open','In Progress','Resolved'];
  if (status && !allowed.includes(status)) return res.status(400).json({ message: 'Invalid complaint status.' });
  const complaint = await Complaint.findByIdAndUpdate(req.params.id, { ...(status && { status }), ...(response !== undefined && { response }) }, { new: true, runValidators: true })
    .populate('studentId', 'name email rollNo');
  if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });
  res.json(complaint);
};

// DELETE: remove a complaint (staff only).
export const deleteComplaint = async (req, res) => {
  const complaint = await Complaint.findByIdAndDelete(req.params.id);
  if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });
  res.json({ message: 'Complaint deleted successfully.' });
};
