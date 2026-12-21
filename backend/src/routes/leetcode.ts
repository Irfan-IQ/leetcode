import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../auth/session";
import { usernameSchema } from "../services/userDirectory";
import {
  connectLeetCode,
  disconnectLeetCode,
  issueVerificationToken,
  previewLeetCode,
  verifyLeetCodeOwnership,
} from "../services/leetcodeConnection";

export const leetcodeRouter = Router();

leetcodeRouter.get("/preview", requireAuth, async (req, res, next) => {
  try {
    const username = usernameSchema.parse(req.query.username);
    const profile = await previewLeetCode(username);
    if (!profile) return res.status(404).json({ error: "LeetCode user not found" });
    res.json({ profile });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.issues[0]?.message ?? "invalid username" });
    next(err);
  }
});

leetcodeRouter.post("/connect", requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({ username: usernameSchema });
    const { username } = schema.parse(req.body);
    const result = await connectLeetCode(req.userId!, username);
    res.status(201).json(result);
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.issues[0]?.message ?? "invalid input" });
    const msg = err instanceof Error ? err.message : "failed";
    if (/not found/i.test(msg)) return res.status(404).json({ error: msg });
    if (/claimed/i.test(msg)) return res.status(409).json({ error: msg });
    next(err);
  }
});

leetcodeRouter.post("/verify/token", requireAuth, async (req, res, next) => {
  try {
    const token = await issueVerificationToken(req.userId!);
    res.json({ token, instructions: "Paste this token anywhere in your LeetCode profile's About Me, save it, then POST /api/leetcode/verify." });
  } catch (err) {
    next(err);
  }
});

leetcodeRouter.post("/verify", requireAuth, async (req, res, next) => {
  try {
    const result = await verifyLeetCodeOwnership(req.userId!);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

leetcodeRouter.delete("/connect", requireAuth, async (req, res, next) => {
  try {
    await disconnectLeetCode(req.userId!);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
