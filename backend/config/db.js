import mongoose from "mongoose";

let cached = globalThis.__mongoose;

if (!cached) {
  cached = globalThis.__mongoose = { conn: null, promise: null };
}

export function connectDB() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/food-order";
  if (cached.conn) {
    return Promise.resolve(cached.conn);
  }
  if (!cached.promise) {
    cached.promise = mongoose.connect(uri).then((m) => {
      cached.conn = m.connection;
      return cached.conn;
    });
  }
  return cached.promise;
}
