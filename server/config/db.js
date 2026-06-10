import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/staymate');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`Database Connection Warning: Failed to connect to MongoDB (${error.message}).`);
    console.log('The server will start, but API endpoints will require a running MongoDB instance to function.');
  }
};
