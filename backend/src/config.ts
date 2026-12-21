import "dotenv/config";

function env(name: string, fallback?: string): string {
  const v = process.env[name];
  if (v && v.length > 0) return v;
  if (fallback !== undefined) return fallback;
  throw new Error(`Missing required env var: ${name}`);
}

export const config = {
  port: Number(env("PORT", "4000")),
  username: env("LEETCODE_USERNAME", ""),
  graphqlUrl: env("LEETCODE_GRAPHQL_URL", "https://leetcode.com/graphql"),
  cacheTtlSeconds: Number(env("CACHE_TTL_SECONDS", "300")),
  corsOrigin: env("CORS_ORIGIN", "http://localhost:3000"),
  databaseUrl: env("DATABASE_URL", "file:./dev.db"),
  syncIntervalMinutes: Number(env("SYNC_INTERVAL_MINUTES", "60")),
  syncConcurrency: Number(env("SYNC_CONCURRENCY", "2")),
  syncRetryLimit: Number(env("SYNC_RETRY_LIMIT", "3")),
};
