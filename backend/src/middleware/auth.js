import { config } from "../config/env.js";
import { PlatformUser } from "../models/index.js";
import { signAuthToken, verifyAuthToken } from "../utils/jwt.js";

function parseCookieMaxAge() {
  // Parse simple durations like "30d", "12h", "60m"
  const m = /^(\d+)([dhm])$/i.exec(config.jwtExpiresIn.trim());
  if (!m) return 30 * 24 * 60 * 60 * 1000;
  const n = Number(m[1]);
  const unit = m[2].toLowerCase();
  if (unit === "d") return n * 24 * 60 * 60 * 1000;
  if (unit === "h") return n * 60 * 60 * 1000;
  return n * 60 * 1000;
}

export function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: config.cookieSameSite,
    secure: config.cookieSecure || (config.isProd && config.cookieSameSite === "none"),
    path: "/",
    domain: config.cookieDomain,
    maxAge: parseCookieMaxAge(),
  };
}

export function issueAuthCookie(res, user) {
  const token = signAuthToken({
    sub: user._id.toString(),
    tv: user.tokenVersion ?? 0,
  });
  res.cookie(config.cookieName, token, cookieOptions());
  return token;
}

export function clearAuthCookie(res) {
  res.clearCookie(config.cookieName, {
    httpOnly: true,
    sameSite: config.cookieSameSite,
    secure: config.cookieSecure || (config.isProd && config.cookieSameSite === "none"),
    path: "/",
    domain: config.cookieDomain,
  });
}

export function extractToken(req) {
  const fromCookie = req.cookies?.[config.cookieName];
  if (fromCookie) return fromCookie;
  const auth = req.headers?.authorization;
  if (typeof auth === "string" && auth.startsWith("Bearer ")) {
    return auth.slice(7).trim();
  }
  return null;
}

export async function loadAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) return next();

    const payload = verifyAuthToken(token);
    if (!payload?.sub) return next();

    const user = await PlatformUser.findById(payload.sub)
      .select("_id tokenVersion")
      .lean();
    if (!user) return next();
    if ((user.tokenVersion ?? 0) !== (payload.tv ?? 0)) return next();

    req.userId = user._id.toString();
    next();
  } catch {
    // Invalid or expired token -> treat as unauthenticated
    next();
  }
}

export function requireAuth(req, res, next) {
  if (!req.userId) return res.status(401).json({ error: "authentication required" });
  next();
}
