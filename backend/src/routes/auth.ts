import { Router } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { prisma } from "../db";
import { hashPassword, verifyPassword } from "../auth/crypto";
import { createSession, destroySession, requireAuth } from "../auth/session";

export const authRouter = Router();

const loginLimiter = rateLimit({
  windowMs: 60_000,
  limit: 8,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many login attempts, slow down." },
});
const registerLimiter = rateLimit({
  windowMs: 60 * 60_000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many accounts from this IP, try again later." },
});

const registerSchema = z.object({
  displayName: z.string().trim().min(1).max(60),
  email: z.string().trim().toLowerCase().email(),
  username: z
    .string()
    .trim()
    .min(3)
    .max(24)
    .regex(/^[a-z0-9_]+$/i, "username: letters, digits, underscore only"),
  password: z.string().min(8).max(200),
});

const loginSchema = z.object({
  identifier: z.string().trim().min(1),
  password: z.string().min(1),
});

function publicUser(u: { id: string; email: string; username: string; displayName: string; avatarUrl: string | null; bio: string | null; xp: number; level: string; rating: number; streakCurrent: number; streakLongest: number; createdAt: Date }) {
  return {
    id: u.id,
    email: u.email,
    username: u.username,
    displayName: u.displayName,
    avatarUrl: u.avatarUrl,
    bio: u.bio,
    xp: u.xp,
    level: u.level,
    rating: u.rating,
    streakCurrent: u.streakCurrent,
    streakLongest: u.streakLongest,
    createdAt: u.createdAt,
  };
}

authRouter.post("/register", registerLimiter, async (req, res, next) => {
  try {
    const body = registerSchema.parse(req.body);
    const existing = await prisma.platformUser.findFirst({
      where: { OR: [{ email: body.email }, { username: body.username }] },
    });
    if (existing) {
      const field = existing.email === body.email ? "email" : "username";
      return res.status(409).json({ error: `${field} already in use` });
    }
    const passwordHash = await hashPassword(body.password);
    const user = await prisma.platformUser.create({
      data: {
        email: body.email,
        username: body.username,
        displayName: body.displayName,
        passwordHash,
      },
    });
    await createSession(res, user.id, req);
    res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.issues[0]?.message ?? "invalid input" });
    next(err);
  }
});

authRouter.post("/login", loginLimiter, async (req, res, next) => {
  try {
    const { identifier, password } = loginSchema.parse(req.body);
    const user = await prisma.platformUser.findFirst({
      where: { OR: [{ email: identifier.toLowerCase() }, { username: identifier }] },
    });
    if (!user) return res.status(401).json({ error: "invalid credentials" });
    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "invalid credentials" });
    await createSession(res, user.id, req);
    res.json({ user: publicUser(user) });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: "invalid input" });
    next(err);
  }
});

authRouter.post("/logout", requireAuth, async (req, res, next) => {
  try {
    await destroySession(req, res);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

authRouter.get("/me", async (req, res, next) => {
  try {
    if (!req.userId) return res.json({ user: null });
    const u = await prisma.platformUser.findUnique({
      where: { id: req.userId },
      include: { leetcodeConnection: true },
    });
    if (!u) return res.json({ user: null });
    res.json({ user: publicUser(u), leetcodeConnection: u.leetcodeConnection });
  } catch (err) {
    next(err);
  }
});
