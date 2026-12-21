import mongoose from "mongoose";
import { config } from "./env.js";

mongoose.set("strictQuery", true);

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  mongoose.connection.on("error", (err) => {
    console.error("[mongodb] connection error:", err.message);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("[mongodb] disconnected");
  });

  await mongoose.connect(config.mongoUri, {
    autoIndex: true,
    serverSelectionTimeoutMS: 10000,
  });

  console.log("[mongodb] connected");
  return mongoose.connection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function isDatabaseReady() {
  return mongoose.connection.readyState === 1;
}
