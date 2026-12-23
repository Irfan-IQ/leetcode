import { z } from "zod";
import { PlatformUser } from "../models/index.js";
import { hashPassword, verifyPassword } from "../utils/crypto.js";
import { issueAuthCookie } from "../middleware/auth.js";
import { publicUser } from "./authController.js";

const profileSchema = z.object({
  displayName: z.string().trim().min(1).max(60).optional(),
  bio: z.string().trim().max(500).nullable().optional(),
  avatarUrl: z
    .string()
    .url()
    .max(500)
    .refine((v) => {
      try {
        const u = new URL(v);
        return u.protocol === "http:" || u.protocol === "https:";
      } catch {
        return false;
      }
    }, "avatarUrl must use http or https")
    .nullable()
    .optional(),
  profileVisible: z.boolean().optional(),
  friendsOpen: z.boolean().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(200),
});

export async function updateProfile(req, res, next) {
  try {
    const body = profileSchema.parse(req.body);
    const user = await PlatformUser.findByIdAndUpdate(req.userId, { $set: body }, { new: true }).lean();
    if (!user) return res.status(404).json({ error: "user not found" });
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const body = passwordSchema.parse(req.body);
    const user = await PlatformUser.findById(req.userId);
    if (!user) return res.status(401).json({ error: "not authenticated" });
    const ok = await verifyPassword(body.currentPassword, user.passwordHash);
    if (!ok) return res.status(400).json({ error: "current password is incorrect" });

    user.passwordHash = await hashPassword(body.newPassword);
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    await user.save();

    // Re-issue cookie for the current device so the user stays logged in
    issueAuthCookie(res, user);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}
