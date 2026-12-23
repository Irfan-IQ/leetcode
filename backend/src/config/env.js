import "dotenv/config";

function env(name, fallback) {
  const v = process.env[name];
  if (v !== undefined && v !== "") return v;
  if (fallback !== undefined) return fallback;
  throw new Error(`Missing required env var: ${name}`);
}

const nodeEnv = env("NODE_ENV", "development");
const isProd = nodeEnv === "production";

if (isProd) {
  const required = ["JWT_SECRET", "MONGODB_URI", "CORS_ORIGIN", "FRONTEND_URL"];
  const missing = required.filter((k) => !process.env[k] || !process.env[k].trim());
  if (missing.length > 0) {
    throw new Error(`Missing required production env var(s): ${missing.join(", ")}`);
  }
  if (process.env.JWT_SECRET.trim() === "dev-jwt-secret-change-in-production") {
    throw new Error("JWT_SECRET must not use the development default in production");
  }
}

const rawOrigins = env("CORS_ORIGIN", "http://localhost:5173,http://localhost:3000");

export const config = {
  port: Number(env("PORT", "4000")),
  nodeEnv,
  isProd,
  mongoUri: env("MONGODB_URI", "mongodb://127.0.0.1:27017/sastracode"),
  username: env("LEETCODE_USERNAME", ""),
  graphqlUrl: env("LEETCODE_GRAPHQL_URL", "https://leetcode.com/graphql"),
  cacheTtlSeconds: Number(env("CACHE_TTL_SECONDS", "300")),
  corsOrigins: rawOrigins
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  syncIntervalMinutes: Number(env("SYNC_INTERVAL_MINUTES", "60")),
  syncCron: env("SYNC_CRON", "0 * * * *"),
  syncConcurrency: Number(env("SYNC_CONCURRENCY", "2")),
  syncRetryLimit: Number(env("SYNC_RETRY_LIMIT", "3")),
  jwtSecret: env("JWT_SECRET", env("SESSION_SECRET", "dev-jwt-secret-change-in-production")),
  jwtExpiresIn: env("JWT_EXPIRES_IN", "30d"),
  cookieName: env("COOKIE_NAME", "sc_token"),
  cookieSecure: env("COOKIE_SECURE", "false") === "true",
  cookieSameSite: env("COOKIE_SAME_SITE", "lax"),
  cookieDomain: env("COOKIE_DOMAIN", "") || undefined,
  passwordResetTtlMinutes: Number(env("PASSWORD_RESET_TTL_MINUTES", "30")),
  frontendUrl: env("FRONTEND_URL", "http://localhost:5173"),
  resendApiKey: env("RESEND_API_KEY", ""),
  mailFrom: env("MAIL_FROM", ""),
};
