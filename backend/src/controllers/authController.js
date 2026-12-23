import { z } from "zod";
import { PlatformUser, LeetCodeConnection, PasswordResetToken } from "../models/index.js";
import { config } from "../config/env.js";
import { hashPassword, hashToken, newResetToken, verifyPassword } from "../utils/crypto.js";
import { clearAuthCookie, issueAuthCookie } from "../middleware/auth.js";
import { serializeConnection } from "../services/leetcodeConnection.js";
import { sendPasswordResetEmail } from "../utils/email.js";

export function publicUser(u) {
  return {
    id: u._id.toString(),
    email: u.email,
    username: u.username,
    displayName: u.displayName,
    avatarUrl: u.avatarUrl ?? null,
    bio: u.bio ?? null,
    profileVisible: u.profileVisible ?? true,
    friendsOpen: u.friendsOpen ?? true,
    xp: u.xp ?? 0,
    level: u.level ?? "Bronze",
    rating: u.rating ?? 1200,
    streakCurrent: u.streakCurrent ?? 0,
    streakLongest: u.streakLongest ?? 0,
    createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : new Date().toISOString(),
  };
}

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

const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
});

const resetPasswordSchema = z.object({
  token: z.string().min(10),
  newPassword: z.string().min(8).max(200),
});

export async function register(req, res, next) {
  try {
    const body = registerSchema.parse(req.body);
    const usernameLower = body.username.toLowerCase();
    const existing = await PlatformUser.findOne({
      $or: [{ email: body.email }, { usernameLower }, { username: body.username }],
    }).lean();
    if (existing) {
      const field = existing.email === body.email ? "email" : "username";
      return res.status(409).json({ error: `${field} already in use` });
    }
    const passwordHash = await hashPassword(body.password);
    const user = await PlatformUser.create({
      email: body.email,
      username: body.username,
      usernameLower,
      displayName: body.displayName,
      passwordHash,
    });
    issueAuthCookie(res, user);
    res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { identifier, password } = loginSchema.parse(req.body);
    const lower = identifier.toLowerCase();
    const user = await PlatformUser.findOne({
      $or: [{ email: lower }, { usernameLower: lower }, { username: identifier }],
    });
    if (!user) return res.status(401).json({ error: "invalid credentials" });
    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "invalid credentials" });
    user.lastSeenAt = new Date();
    await user.save();
    issueAuthCookie(res, user);
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function logout(_req, res) {
  clearAuthCookie(res);
  res.json({ ok: true });
}

export async function me(req, res, next) {
  try {
    if (!req.userId) return res.json({ user: null });
    const user = await PlatformUser.findById(req.userId).lean();
    if (!user) return res.json({ user: null });
    const conn = await LeetCodeConnection.findOne({ platformUserId: user._id }).lean();
    res.json({
      user: publicUser(user),
      leetcodeConnection: serializeConnection(conn),
    });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);
    const user = await PlatformUser.findOne({ email }).lean();

    // Always return generic success message to prevent email enumeration
    const response = {
      ok: true,
      message: "If an account exists for that email, a password reset link has been generated.",
    };

    if (user) {
      const rawToken = newResetToken();
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + config.passwordResetTtlMinutes * 60_000);

      await PasswordResetToken.deleteMany({ userId: user._id, usedAt: null });
      await PasswordResetToken.create({
        userId: user._id,
        tokenHash,
        expiresAt,
      });

      const resetUrl = `${config.frontendUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
      if (!config.isProd) {
        console.log(`[auth] Password reset link for ${email}: ${resetUrl}`);
        response.devResetUrl = resetUrl;
      }

      try {
        await sendPasswordResetEmail({
          to: email,
          resetUrl,
          ttlMinutes: config.passwordResetTtlMinutes,
        });
      } catch (err) {
        console.error("[auth] failed to send reset email:", err instanceof Error ? err.message : "unknown");
      }
    }

    res.json(response);
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = resetPasswordSchema.parse(req.body);
    const tokenHash = hashToken(token);

    const record = await PasswordResetToken.findOne({
      tokenHash,
      usedAt: null,
      expiresAt: { $gt: new Date() },
    });
    if (!record) {
      return res.status(400).json({ error: "Invalid or expired reset token" });
    }

    const user = await PlatformUser.findById(record.userId);
    if (!user) {
      return res.status(400).json({ error: "Invalid or expired reset token" });
    }

    user.passwordHash = await hashPassword(newPassword);
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    await user.save();

    record.usedAt = new Date();
    await record.save();

    clearAuthCookie(res);
    res.json({ ok: true, message: "Password has been reset. You can now log in." });
  } catch (err) {
    next(err);
  }
}
