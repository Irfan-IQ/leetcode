import { z } from "zod";
import { usernameSchema } from "../services/userDirectory.js";
import {
  connectLeetCode,
  disconnectLeetCode,
  issueVerificationToken,
  previewLeetCode,
  verifyLeetCodeOwnership,
} from "../services/leetcodeConnection.js";

export async function preview(req, res, next) {
  try {
    const username = usernameSchema.parse(req.query.username);
    const profile = await previewLeetCode(username);
    if (!profile) return res.status(404).json({ error: "LeetCode user not found" });
    res.json({ profile });
  } catch (err) {
    next(err);
  }
}

export async function connect(req, res, next) {
  try {
    const schema = z.object({ username: usernameSchema });
    const { username } = schema.parse(req.body);
    const result = await connectLeetCode(req.userId, username);
    res.status(201).json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "failed";
    if (/not found/i.test(msg)) return res.status(404).json({ error: msg });
    if (/claimed/i.test(msg)) return res.status(409).json({ error: msg });
    next(err);
  }
}

export async function issueToken(req, res, next) {
  try {
    const token = await issueVerificationToken(req.userId);
    res.json({
      token,
      instructions:
        "Paste this token anywhere in your LeetCode profile's About Me, save it, then click Verify.",
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "failed";
    if (/no leetcode/i.test(msg)) return res.status(400).json({ error: msg });
    next(err);
  }
}

export async function verify(req, res, next) {
  try {
    const result = await verifyLeetCodeOwnership(req.userId);
    res.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "failed";
    if (/claimed/i.test(msg)) return res.status(409).json({ error: msg });
    if (/no leetcode|no verification/i.test(msg)) return res.status(400).json({ error: msg });
    next(err);
  }
}

export async function disconnect(req, res, next) {
  try {
    await disconnectLeetCode(req.userId);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}
