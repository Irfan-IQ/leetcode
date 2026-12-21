import { Router } from "express";
import * as developersController from "../controllers/developersController.js";

export const developersRouter = Router();

developersRouter.get("/", developersController.list);
developersRouter.get("/by-username/:username", developersController.getByUsername);
developersRouter.get("/:id", developersController.getById);
