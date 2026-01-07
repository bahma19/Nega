/**
 * MongoDB connection using Mongoose.
 * Uses a single exported function to connect and keep code testable.
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment');
  }
  try {
    await mongoose.connect(uri, {
      // options kept minimal because mongoose 7+ uses sensible defaults
      dbName: 'ecommerce',
    });
    // eslint-disable-next-line no-console
    console.log('MongoDB connected');
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
};

module.exports = connectDB;