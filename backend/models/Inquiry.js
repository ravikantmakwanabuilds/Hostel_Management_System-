import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  phone: { type: String, required: true, trim: true, maxlength: 20 },
  email: { type: String, trim: true, lowercase: true, maxlength: 120, default: '' },
  course: { type: String, trim: true, maxlength: 60, default: '' },
  roomType: { type: String, enum: ['Single', 'Double', 'Triple', 'Dormitory', 'Not sure'], default: 'Not sure' },
  message: { type: String, trim: true, maxlength: 500, default: '' },
  status: { type: String, enum: ['New', 'Contacted', 'Admitted', 'Closed'], default: 'New' }
}, { timestamps: true });

export default mongoose.model('Inquiry', inquirySchema);
