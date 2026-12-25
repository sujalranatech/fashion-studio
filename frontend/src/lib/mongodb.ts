import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  retryAt?: number;
  lastError?: unknown;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache || { conn: null, promise: null };

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (!MONGODB_URI) throw new Error("MONGODB_URI is not configured.");
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  // Share a connection attempt across routes and briefly back off after failure.
  // A healthy connection always bypasses the backoff.
  if (!cached.promise && Date.now() < (cached.retryAt || 0)) {
    throw cached.lastError || new Error("MongoDB is temporarily unavailable.");
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 30000,
      maxPoolSize: 10,
      minPoolSize: 1,
      family: 4,
    }).then(connection => {
      cached.conn = connection;
      cached.retryAt = 0;
      cached.lastError = undefined;
      return connection;
    }).catch(error => {
      cached.conn = null;
      cached.lastError = error;
      cached.retryAt = Date.now() + 10000;
      throw error;
    }).finally(() => {
      cached.promise = null;
    });
  }

  return cached.promise;
}

export default connectToDatabase;
