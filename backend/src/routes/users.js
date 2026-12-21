import { Router } from "express";
import * as usersController from "../controllers/usersController.js";

export const usersRouter = Router();

usersRouter.post("/", usersController.create);
usersRouter.get("/", usersController.list);
usersRouter.get("/:id", usersController.getById);
usersRouter.get("/:id/statistics", usersController.getStatistics);
usersRouter.get("/:id/activity", usersController.getActivity);
usersRouter.get("/:id/badges", usersController.getBadges);
usersRouter.get("/:id/dashboard", usersController.getDashboard);
usersRouter.post("/:id/sync", usersController.sync);
usersRouter.delete("/:id", usersController.remove);
