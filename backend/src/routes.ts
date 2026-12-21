import { Router, Request, Response, NextFunction } from "express";
import { config } from "./config";
import { clearDashboardCache, getDashboard } from "./services/dashboard";
import { GraphQLError, HttpError } from "./graphql/client";

export const router = Router();

router.get("/health", (_req, res) => {
  res.json({ ok: true, defaultUser: config.username || null });
});

router.get("/dashboard/:username?", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const username = req.params.username || config.username;
    if (!username) {
      return res.status(400).json({ error: "username required (path or LEETCODE_USERNAME env)" });
    }
    const data = await getDashboard(username);
    if (!data.profile) {
      return res.status(404).json({ error: `user not found: ${username}`, data });
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.post("/cache/clear", (_req, res) => {
  clearDashboardCache();
  res.json({ ok: true });
});

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err instanceof GraphQLError) {
    return res.status(502).json({ error: err.message, graphqlErrors: err.errors });
  }
  const message = err instanceof Error ? err.message : "unknown error";
  res.status(500).json({ error: message });
}
