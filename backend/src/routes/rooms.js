import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import * as roomsController from "../controllers/roomsController.js";

export const roomsRouter = Router();

// Public invite preview (works before login)
roomsRouter.get("/join/:inviteCode", roomsController.previewInvite);

// All remaining room routes require authentication
roomsRouter.use(requireAuth);

roomsRouter.get("/", roomsController.list);
roomsRouter.post("/", roomsController.create);
roomsRouter.post("/join-code", roomsController.joinCode);
roomsRouter.post("/join/:inviteCode", roomsController.joinInvite);
roomsRouter.post("/invitations/:inviteId/respond", roomsController.respondInvitation);

roomsRouter.get("/:id", roomsController.detail);
roomsRouter.patch("/:id", roomsController.update);
roomsRouter.delete("/:id", roomsController.remove);
roomsRouter.post("/:id/leave", roomsController.leave);
roomsRouter.delete("/:id/members/:userId", roomsController.removeMember);
roomsRouter.post("/:id/invite", roomsController.inviteUser);
roomsRouter.delete("/:id/invitations/:inviteId", roomsController.revokeInvitation);
roomsRouter.post("/:id/rotate-invite", roomsController.rotateInvite);
roomsRouter.post("/:id/transfer-ownership", roomsController.transferOwnership);
roomsRouter.post("/:id/sync", roomsController.sync);
