import { Router } from "express";
import * as dashboardController from "../controllers/dashboardController.js";

export const apiRouter = Router();

apiRouter.get("/health", dashboardController.health);
apiRouter.get("/dashboard/:username?", dashboardController.dashboard);
apiRouter.post("/cache/clear", dashboardController.clearCache);
