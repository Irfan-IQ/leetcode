import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth.js";
import * as usersController from "../controllers/usersController.js";

export const usersRouter = Router();

const addUserLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 15,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many profiles added, try again later." },
});

const syncLimiter = rateLimit({
  windowMs: 60_000,
  limit: 15,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many sync requests, slow down." },
});

usersRouter.post("/", requireAuth, addUserLimiter, usersController.create);
usersRouter.get("/", usersController.list);
usersRouter.get("/:id", usersController.getById);
usersRouter.get("/:id/statistics", usersController.getStatistics);
usersRouter.get("/:id/activity", usersController.getActivity);
usersRouter.get("/:id/badges", usersController.getBadges);
usersRouter.get("/:id/dashboard", usersController.getDashboard);
usersRouter.post("/:id/sync", requireAuth, syncLimiter, usersController.sync);
usersRouter.delete("/:id", requireAuth, usersController.remove);
