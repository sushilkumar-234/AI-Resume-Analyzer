import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function connectDB() {
  mongoose.set("strictQuery", true);

  let attempt = 0;

  while (true) {
    attempt++;

    try {
      logger.info(`Connecting to MongoDB (attempt ${attempt})...`);

      await mongoose.connect(env.mongoUri, {
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
      });

      logger.info("MongoDB connected successfully");
      return;
    } catch (err) {
      logger.error(`MongoDB connection failed: ${err.message}`);
      logger.info("Retrying MongoDB connection in 5 seconds...");
      await delay(5000);
    }
  }
}
