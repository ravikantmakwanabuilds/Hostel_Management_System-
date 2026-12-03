import mongoose from 'mongoose';
const feeSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 0 },
  dueDate: { type: Date, required: true },
  status: { type: String, enum: ['Pending','Paid','Overdue'], default: 'Pending' },
  paidAt: { type: Date, default: null },
  description: { type: String, default: 'Hostel fee' }
}, { timestamps: true });
export default mongoose.model('Fee', feeSchema);
