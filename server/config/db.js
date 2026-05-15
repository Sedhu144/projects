import mongoose from 'mongoose';

export const connectDb = async () => {
  if (!process.env.MONGODB_URI) {
    console.log('MongoDB skipped: MONGODB_URI is not configured.');
    return null;
  }

  try {
    const connection = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB connected: ${connection.connection.name}`);
    return connection;
  } catch (error) {
    console.warn(`MongoDB unavailable, running in memory only: ${error.message}`);
    return null;
  }
};
