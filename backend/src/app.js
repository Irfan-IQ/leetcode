import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { config } from "./config/env.js";
import { loadAuth } from "./middleware/auth.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { apiRouter } from "./routes/index.js";
import { usersRouter } from "./routes/users.js";
import { authRouter } from "./routes/auth.js";
import { accountRouter } from "./routes/account.js";
import { leetcodeRouter } from "./routes/leetcode.js";
import { developersRouter } from "./routes/developers.js";
import { roomsRouter } from "./routes/rooms.js";

export function createApp() {
  const app = express();

  // Trust Render / Vercel reverse proxies so secure cookies and rate-limit IPs work correctly
  app.set("trust proxy", 1);

  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-to-server / curl requests with no Origin header
        if (!origin) return callback(null, true);
        if (config.corsOrigins.includes(origin)) return callback(null, true);
        return callback(new Error(`Origin not allowed by CORS: ${origin}`));
      },
      credentials: true,
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));
  app.use(loadAuth);

  app.use("/api", apiRouter);
  app.use("/api/users", usersRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/account", accountRouter);
  app.use("/api/leetcode", leetcodeRouter);
  app.use("/api/developers", developersRouter);
  app.use("/api/rooms", roomsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
