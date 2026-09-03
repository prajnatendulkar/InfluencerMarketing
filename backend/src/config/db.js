import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    // Disable command buffering to prevent queries from hanging 10,000ms when DB is disconnected
    mongoose.set('bufferCommands', false);

    // Attempt primary connection
    try {
      const conn = await mongoose.connect(
        process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/influxai_db',
        {
          serverSelectionTimeoutMS: 15000,
          connectTimeoutMS: 15000,
        }
      );
      console.log(`[MongoDB] Database connected successfully: ${conn.connection.host}`);
      return;
    } catch (primaryErr) {
      console.warn('[MongoDB] Primary Atlas connection failed:', primaryErr.message || primaryErr);
      console.warn('[MongoDB] Attempting fallback to localhost...');
      // Fallback to localhost MongoDB
      try {
        const fallbackConn = await mongoose.connect('mongodb://127.0.0.1:27017/influxai_db', {
          serverSelectionTimeoutMS: 5000,
          connectTimeoutMS: 5000,
        });
        console.log(`[MongoDB] Fallback connection established: ${fallbackConn.connection.host}`);
        return;
      } catch (fallbackErr) {
        console.error('[MongoDB] Both primary and fallback connections failed:', fallbackErr.message);
        process.exit(1);
      }
    }
  } catch (error) {
    console.error(`[MongoDB] Connection error: ${error.message}`);
    // Exit process to avoid running without a database
    process.exit(1);
  }
};
