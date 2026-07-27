import mongoose from "mongoose";
import dns from "node:dns";

const DB_URI = process.env.DB_URI;

if (!DB_URI) {
  throw new Error("DB_URI is missing. Add it to .env.local");
}

/**
 * Some ISP/corporate resolvers refuse SRV lookups, which breaks `mongodb+srv://`.
 * Fall back to public resolvers when that happens so Atlas stays reachable.
 */
function useFallbackDns() {
  const servers = (process.env.DNS_SERVERS || "8.8.8.8,1.1.1.1")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  try {
    dns.setServers(servers);
    return true;
  } catch {
    return false;
  }
}

function isSrvFailure(err) {
  return (
    err?.syscall === "querySrv" ||
    /querySrv|ECONNREFUSED|ESERVFAIL|ENOTFOUND/.test(err?.message || "")
  );
}

// Cached across hot reloads in dev and across lambda invocations in prod.
let cached = global._sigmaMongoose;
if (!cached) {
  cached = global._sigmaMongoose = { conn: null, promise: null };
}

const options = {
  bufferCommands: false,
  serverSelectionTimeoutMS: 20000,
};

async function connectWithFallback() {
  try {
    return await mongoose.connect(DB_URI, options);
  } catch (err) {
    if (!isSrvFailure(err) || !useFallbackDns()) throw err;
    return mongoose.connect(DB_URI, options);
  }
}

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = connectWithFallback();
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}

export default connectDB;
