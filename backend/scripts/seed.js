import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Room from '../models/Room.js';
import Fee from '../models/Fee.js';
import Complaint from '../models/Complaint.js';
import Inquiry from '../models/Inquiry.js';

await connectDB();

// Safety: this script DELETES all data. Refuse to run on a database that already has users unless --force is given.
if (!process.argv.includes('--force') && (await User.countDocuments()) > 0) {
  console.log('Database already contains data, so seeding was skipped to protect it.');
  console.log('To wipe everything and recreate the demo data run:  npm run seed:force');
  await mongoose.disconnect();
  process.exit(0);
}

await Promise.all([User.deleteMany({}), Room.deleteMany({}), Fee.deleteMany({}), Complaint.deleteMany({}), Inquiry.deleteMany({})]);

const day = 86400000;
const [admin, warden, ravikant, kunal, jay, meet, harsh] = await User.create([
  { name: 'Hostel Administrator', email: 'admin@hostel.com', password: 'Admin@123', role: 'admin' },
  { name: 'Demo Warden', email: 'warden@hostel.com', password: 'Warden@123', role: 'warden' },
  { name: 'Ravikant Makwana', email: 'student@hostel.com', password: 'Student@123', role: 'student', rollNo: 'B-10', course: 'MCA', phone: '9876543210' },
  { name: 'Kunal Patel', email: 'kunal@hostel.com', password: 'Student@123', role: 'student', rollNo: 'B-11', course: 'MCA', phone: '9876500011' },
  { name: 'Jay Solanki', email: 'jay@hostel.com', password: 'Student@123', role: 'student', rollNo: 'B-12', course: 'BCA', phone: '9876500012' },
  { name: 'Meet Shah', email: 'meet@hostel.com', password: 'Student@123', role: 'student', rollNo: 'B-13', course: 'MCA', phone: '9876500013' },
  { name: 'Harsh Parmar', email: 'harsh@hostel.com', password: 'Student@123', role: 'student', rollNo: 'B-14', course: 'BBA', phone: '9876500014' }
]);

await Room.create([
  { roomNumber: 'A-101', floor: 1, type: 'Double', capacity: 2, monthlyRent: 4500, assignedStudents: [ravikant._id, kunal._id], facilities: ['Attached bath', 'Wi-Fi'] },
  { roomNumber: 'A-102', floor: 1, type: 'Triple', capacity: 3, monthlyRent: 3500, assignedStudents: [jay._id], facilities: ['Wi-Fi'] },
  { roomNumber: 'A-103', floor: 1, type: 'Triple', capacity: 3, monthlyRent: 3500, facilities: ['Wi-Fi'] },
  { roomNumber: 'B-201', floor: 2, type: 'Single', capacity: 1, monthlyRent: 6000, assignedStudents: [meet._id], facilities: ['Attached bath', 'Study desk'] },
  { roomNumber: 'B-202', floor: 2, type: 'Double', capacity: 2, monthlyRent: 4500, facilities: ['Study desk'] },
  { roomNumber: 'B-203', floor: 2, type: 'Dormitory', capacity: 6, monthlyRent: 2500, facilities: ['Wi-Fi', 'Common bath'] }
]);

await Fee.create([
  { studentId: ravikant._id, amount: 4500, dueDate: new Date(Date.now() + 7 * day), status: 'Pending', description: 'November hostel fee' },
  { studentId: kunal._id, amount: 4500, dueDate: new Date(Date.now() - 10 * day), status: 'Paid', paidAt: new Date(Date.now() - 12 * day), description: 'October hostel fee' },
  { studentId: jay._id, amount: 3500, dueDate: new Date(Date.now() - 6 * day), status: 'Pending', description: 'November hostel fee' },
  { studentId: meet._id, amount: 6000, dueDate: new Date(Date.now() + 3 * day), status: 'Pending', description: 'November hostel fee' }
]);

await Complaint.create([
  { studentId: ravikant._id, title: 'Wi-Fi connectivity issue', description: 'Internet connection is unstable in the evening.', category: 'Internet', status: 'Open' },
  { studentId: jay._id, title: 'Tube light not working', description: 'The tube light in the room has stopped working since two days.', category: 'Maintenance', status: 'In Progress', response: 'Electrician has been informed and will visit tomorrow.' },
  { studentId: kunal._id, title: 'Water cooler cleaning', description: 'The water cooler on the first floor needs cleaning.', category: 'Cleanliness', status: 'Resolved', response: 'Cleaned on Monday.' }
]);

console.log('Demo data created.');
console.log('  Admin  :', admin.email, '/ Admin@123');
console.log('  Warden :', warden.email, '/ Warden@123');
console.log('  Student:', ravikant.email, '/ Student@123  (also kunal@, jay@, meet@, harsh@hostel.com)');
await Inquiry.create([
  { name: 'Aarav Shah', phone: '9825012345', email: 'aarav@example.com', course: 'BCA', roomType: 'Double', message: 'Sample enquiry: need a room from next month.', status: 'New' },
  { name: 'Dhruv Mehta', phone: '9825054321', course: 'MCA', roomType: 'Single', message: 'Sample enquiry: please share the fee details.', status: 'Contacted' },
  { name: 'Parth Joshi', phone: '9825099999', course: 'B.Com', roomType: 'Triple', status: 'Admitted' }
]);

await mongoose.disconnect();
