import mongoose from 'mongoose';

// Fails fast and loudly: without a DB connection nothing in this app
// can work, so there's no point starting the HTTP server without one.
export async function connectDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set');
  }

  await mongoose.connect(uri, {
    dbName: process.env.MONGODB_DB_NAME || 'sahayika',
  });

  console.log('Connected to MongoDB');
}
