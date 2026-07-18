import mongoose from "mongoose";
// Side-effect import: registers every Mongoose model up front. Without this,
// a serverless bundle that only pulls in e.g. Batch.ts (which references
// "Branch" purely as a ref string) throws MissingSchemaError on .populate()
// the moment it's invoked in an isolated function that never imported Branch
// directly — this doesn't surface in local dev because one long-running
// process ends up importing every model across different requests.
import "@/models";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  var _mongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = global._mongooseCache ?? { conn: null, promise: null };
global._mongooseCache = cache;

export async function connectToDatabase() {
  if (cache.conn) return cache.conn;

  const mongodbUri = process.env.MONGODB_URI;
  if (!mongodbUri) {
    throw new Error("Missing MONGODB_URI environment variable");
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(mongodbUri, {
      bufferCommands: false,
    });
  }

  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw err;
  }

  return cache.conn;
}
