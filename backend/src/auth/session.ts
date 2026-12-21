import { Request, Response, NextFunction, CookieOptions } from "express";
import { prisma } from "../db";
import { config } from "../config";
import { newSessionToken } from "./crypto";

export const SESSION_COOKIE = "lc_session";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

function cookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: config.cookieSecure,
    path: "/",
    maxAge: config.sessionTtlDays * 24 * 60 * 60 * 1000,
  };
}

export async function createSession(res: Response, userId: string, req?: Request) {
  const token = newSessionToken();
  const expiresAt = new Date(Date.now() + config.sessionTtlDays * 24 * 60 * 60 * 1000);
  await prisma.session.create({
    data: {
      userId,
      token,
      expiresAt,
      userAgent: req?.get("user-agent") ?? null,
      ip: req?.ip ?? null,
    },
  });
  res.cookie(SESSION_COOKIE, token, cookieOptions());
}

export async function destroySession(req: Request, res: Response) {
  const token = (req.cookies?.[SESSION_COOKIE] as string | undefined) ?? undefined;
  if (token) {
    await prisma.session.deleteMany({ where: { token } });
  }
  res.clearCookie(SESSION_COOKIE, { path: "/" });
}

export async function loadSession(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = (req.cookies?.[SESSION_COOKIE] as string | undefined) ?? undefined;
    if (!token) return next();
    const s = await prisma.session.findUnique({ where: { token } });
    if (!s) return next();
    if (s.expiresAt.getTime() < Date.now()) {
      await prisma.session.delete({ where: { id: s.id } }).catch(() => {});
      return next();
    }
    req.userId = s.userId;
    next();
  } catch (err) {
    next(err);
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.userId) return res.status(401).json({ error: "authentication required" });
  next();
}
