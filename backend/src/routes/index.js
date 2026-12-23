import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth.js";
import * as dashboardController from "../controllers/dashboardController.js";

export const apiRouter = Router();

const dashboardLimiter = rateLimit({
  windowMs: 60_000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many dashboard requests, slow down." },
});

apiRouter.get("/health", dashboardController.health);
apiRouter.get("/dashboard/:username?", dashboardLimiter, dashboardController.dashboard);
apiRouter.post("/cache/clear", requireAuth, dashboardController.clearCache);
