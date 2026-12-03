import { Router } from 'express';
import Room from '../models/Room.js';
const router = Router();

// PUBLIC (no login): summary of room types for the website. Contains no resident or personal data.
router.get('/rooms', async (_req, res) => {
  const rooms = await Room.find().select('type capacity monthlyRent assignedStudents').lean();
  const byType = {};
  for (const r of rooms) {
    const t = (byType[r.type] ||= { type: r.type, fromRent: r.monthlyRent, capacity: r.capacity, rooms: 0, availableBeds: 0 });
    t.rooms += 1;
    t.fromRent = Math.min(t.fromRent, r.monthlyRent);
    t.capacity = Math.max(t.capacity, r.capacity);
    t.availableBeds += Math.max(0, r.capacity - (r.assignedStudents?.length || 0));
  }
  res.json(Object.values(byType));
});

export default router;
