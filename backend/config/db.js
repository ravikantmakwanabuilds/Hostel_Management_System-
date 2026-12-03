import mongoose from 'mongoose';

// One place for the MongoDB connection. Used by server.js and scripts/seed.js.
const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is missing. Add it in backend/.env');
  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    if (/querySrv|ETIMEOUT|ENOTFOUND/.test(err.message)) {
      console.error('Hint: DNS/network is blocking mongodb+srv. Use the standard "mongodb://" Atlas string (Node.js 2.2.12 or later) or another network.');
    } else {
      console.error('Hint: check password in MONGO_URI (URL-encode symbols), Atlas Network Access 0.0.0.0/0, and that the database user exists.');
    }
    throw err;
  }
};

export default connectDB;
