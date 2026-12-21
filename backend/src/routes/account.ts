import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { requireAuth } from "../auth/session";
import { hashPassword, verifyPassword } from "../auth/crypto";

export const accountRouter = Router();

const profileSchema = z.object({
  displayName: z.string().trim().min(1).max(60).optional(),
  bio: z.string().trim().max(500).nullable().optional(),
  avatarUrl: z.string().url().max(500).nullable().optional(),
  profileVisible: z.boolean().optional(),
  friendsOpen: z.boolean().optional(),
});

accountRouter.patch("/profile", requireAuth, async (req, res, next) => {
  try {
    const body = profileSchema.parse(req.body);
    const user = await prisma.platformUser.update({ where: { id: req.userId! }, data: body });
    res.json({ user });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.issues[0]?.message ?? "invalid input" });
    next(err);
  }
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(200),
});

accountRouter.post("/password", requireAuth, async (req, res, next) => {
  try {
    const body = passwordSchema.parse(req.body);
    const user = await prisma.platformUser.findUnique({ where: { id: req.userId! } });
    if (!user) return res.status(401).json({ error: "not authenticated" });
    const ok = await verifyPassword(body.currentPassword, user.passwordHash);
    if (!ok) return res.status(400).json({ error: "current password is incorrect" });
    const passwordHash = await hashPassword(body.newPassword);
    await prisma.platformUser.update({ where: { id: user.id }, data: { passwordHash } });
    // Invalidate all other sessions on password change.
    await prisma.session.deleteMany({ where: { userId: user.id } });
    res.json({ ok: true });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.issues[0]?.message ?? "invalid input" });
    next(err);
  }
});
