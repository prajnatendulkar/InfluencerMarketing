import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    // Disable command buffering to prevent queries from hanging 10,000ms when DB is disconnected
    mongoose.set('bufferCommands', false);

    const conn = await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/influxai_db',
      {
        serverSelectionTimeoutMS: 2000,
        connectTimeoutMS: 2000,
      }
    );
    console.log(`[MongoDB] Database connected successfully: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`[MongoDB] Warning: Database connection issue (${error.message}). Backend will operate with fast fallback mode.`);
  }
};
