import mongoose from 'mongoose';
const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true, trim: true },
  floor: { type: Number, default: 1, min: 0 },
  type: { type: String, enum: ['Single','Double','Triple','Dormitory'], default: 'Double' },
  capacity: { type: Number, required: true, min: 1, max: 20 },
  assignedStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  monthlyRent: { type: Number, required: true, min: 0 },
  facilities: [{ type: String }]
}, { timestamps: true });
roomSchema.virtual('occupied').get(function () { return this.assignedStudents.length; });
roomSchema.set('toJSON', { virtuals: true });
export default mongoose.model('Room', roomSchema);
