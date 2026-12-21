import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../db";
import {
  addUser,
  DuplicateUserError,
  UserNotFoundOnLeetCodeError,
  usernameSchema,
} from "../services/userDirectory";
import { findById, listUsers } from "../repositories/users";
import { syncUser } from "../services/sync";
import { assembleDashboard } from "../services/userDashboard";

export const usersRouter = Router();

const addBody = z.object({ username: usernameSchema });

usersRouter.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username } = addBody.parse(req.body);
    const created = await addUser(username);
    res.status(201).json({ user: created });
  } catch (err) {
    if (err instanceof DuplicateUserError) return res.status(409).json({ error: err.message });
    if (err instanceof UserNotFoundOnLeetCodeError) return res.status(404).json({ error: err.message });
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.issues[0]?.message ?? "invalid input" });
    next(err);
  }
});

usersRouter.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q : undefined;
    const sort = typeof req.query.sort === "string" ? (req.query.sort as "solved" | "ranking" | "recent") : "solved";
    const users = await listUsers({ q, sort });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

usersRouter.get("/:id", async (req, res, next) => {
  try {
    const user = await findById(req.params.id);
    if (!user) return res.status(404).json({ error: "user not found" });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

usersRouter.get("/:id/statistics", async (req, res, next) => {
  try {
    const stats = await prisma.userStatistics.findUnique({ where: { userId: req.params.id } });
    if (!stats) return res.status(404).json({ error: "statistics not available yet" });
    res.json({ statistics: stats });
  } catch (err) {
    next(err);
  }
});

usersRouter.get("/:id/activity", async (req, res, next) => {
  try {
    const activity = await prisma.userActivity.findMany({
      where: { userId: req.params.id },
      orderBy: { activityDate: "asc" },
    });
    res.json({ activity });
  } catch (err) {
    next(err);
  }
});

usersRouter.get("/:id/badges", async (req, res, next) => {
  try {
    const badges = await prisma.userBadge.findMany({ where: { userId: req.params.id } });
    res.json({ badges });
  } catch (err) {
    next(err);
  }
});

usersRouter.get("/:id/dashboard", async (req, res, next) => {
  try {
    const payload = await assembleDashboard(req.params.id);
    if (!payload) return res.status(404).json({ error: "user not found" });
    res.json(payload);
  } catch (err) {
    next(err);
  }
});

usersRouter.post("/:id/sync", async (req, res, next) => {
  try {
    const exists = await prisma.leetCodeUser.findUnique({ where: { id: req.params.id } });
    if (!exists) return res.status(404).json({ error: "user not found" });
    const result = await syncUser({ userId: req.params.id });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

usersRouter.delete("/:id", async (req, res, next) => {
  try {
    const exists = await prisma.leetCodeUser.findUnique({ where: { id: req.params.id } });
    if (!exists) return res.status(404).json({ error: "user not found" });
    await prisma.leetCodeUser.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
