import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { config } from "./config/env.js";
import { loadAuth } from "./middleware/auth.js";
import { requestLogger } from "./middleware/requestLogger.js";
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

  app.disable("x-powered-by");

  // Trust Render / Vercel reverse proxies so secure cookies and rate-limit IPs work correctly
  app.set("trust proxy", 1);

  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("X-DNS-Prefetch-Control", "off");
    res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
    if (config.isProd) {
      res.setHeader("Strict-Transport-Security", "max-age=15552000; includeSubDomains");
    }
    next();
  });

  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-to-server / curl requests with no Origin header
        if (!origin) return callback(null, true);
        if (config.corsOrigins.includes(origin)) return callback(null, true);
        return callback(null, false);
      },
      credentials: true,
    })
  );

  app.use(cookieParser());
  app.use((req, res, next) => {
    const isMutation = !["GET", "HEAD", "OPTIONS"].includes(req.method);
    const origin = req.headers.origin;
    if (
      isMutation &&
      origin &&
      req.cookies?.[config.cookieName] &&
      !config.corsOrigins.includes(origin)
    ) {
      return res.status(403).json({ error: "Origin not allowed" });
    }
    next();
  });
  app.use(express.json({ limit: "1mb" }));
  app.use(requestLogger);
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
