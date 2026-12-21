import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import * as accountController from "../controllers/accountController.js";

export const accountRouter = Router();

accountRouter.patch("/profile", requireAuth, accountController.updateProfile);
accountRouter.post("/password", requireAuth, accountController.changePassword);
