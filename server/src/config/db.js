import mongoose from "mongoose";

export default async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri || uri.includes("<cluster>") || uri.includes("<username>")) {
    console.warn("⚠️ MONGO_URI is not set or contains placeholders. Waiting for valid database connection string.");
    return false;
  }
  try {
    await mongoose.connect(uri);
    console.log("MongoDB connected");
    return true;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    return false;
  }
}
