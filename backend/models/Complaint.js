import mongoose from 'mongoose';
const complaintSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  category: { type: String, enum: ['Maintenance','Cleanliness','Food','Internet','Other'], default: 'Other' },
  status: { type: String, enum: ['Open','In Progress','Resolved'], default: 'Open' },
  response: { type: String, default: '' }
}, { timestamps: true });
export default mongoose.model('Complaint', complaintSchema);
