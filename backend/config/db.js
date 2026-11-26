const mongoose = require('mongoose');

/**
 * Connects the Express application to MongoDB using Mongoose.
 * Reads the connection string exclusively from process.env.MONGO_URI.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is not defined. Check backend/.env.');
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB Connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
  return conn;
};

module.exports = connectDB;
