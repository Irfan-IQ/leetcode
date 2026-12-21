import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import * as leetcodeController from "../controllers/leetcodeController.js";

export const leetcodeRouter = Router();

leetcodeRouter.get("/preview", requireAuth, leetcodeController.preview);
leetcodeRouter.post("/connect", requireAuth, leetcodeController.connect);
leetcodeRouter.post("/verify/token", requireAuth, leetcodeController.issueToken);
leetcodeRouter.post("/verify", requireAuth, leetcodeController.verify);
leetcodeRouter.delete("/connect", requireAuth, leetcodeController.disconnect);
