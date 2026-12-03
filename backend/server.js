import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import 'express-async-errors';
import connectDB from './config/db.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import feeRoutes from './routes/feeRoutes.js';
import complaintRoutes from './routes/complaintRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import inquiryRoutes from './routes/inquiryRoutes.js';
import publicRoutes from './routes/publicRoutes.js';

const app = express();
// Render (and most hosts) put a proxy in front of the app. Needed so rate limiting sees the real visitor IP.
app.set('trust proxy', 1);
app.use(helmet());
const allowedOrigins = [process.env.CLIENT_URL || 'http://localhost:5173', process.env.RENDER_EXTERNAL_URL].filter(Boolean).join(',').split(',').map(o => o.trim()).filter(Boolean);
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '1mb' }));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }));
const inquiryLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, message: { message: 'Too many enquiries from this device. Please try again later.' } });
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'Hostel Management API' }));
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/inquiries', (req, res, next) => (req.method === 'POST' ? inquiryLimiter(req, res, next) : next()), inquiryRoutes);

// Production: the same server also serves the built React app (frontend/dist), so one Render service is enough.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../frontend/dist');
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
  app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(distDir, 'index.html')));
}

app.use((req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` }));
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id supplied.' });
  if (err.code === 11000) return res.status(409).json({ message: 'A record with this value already exists.' });
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

const start = async () => {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in backend/.env');
  await connectDB();
  const port = process.env.PORT || 5000;
  app.listen(port, '0.0.0.0', () => console.log(`Server running on port ${port}`));
};
start().catch(err => { console.error('Startup failed:', err.message); process.exit(1); });
