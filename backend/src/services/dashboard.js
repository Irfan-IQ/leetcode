import { TtlCache } from "../utils/cache.js";
import { config } from "../config/env.js";
import { fetchProfile } from "./profile.js";
import { fetchStats } from "./stats.js";
import { fetchCalendar } from "./activity.js";
import { fetchRecent } from "./recent.js";
import { fetchContest } from "./contest.js";
import { fetchBadges } from "./badges.js";

const cache = new TtlCache(config.cacheTtlSeconds);

async function safe(label, fn, unavailable) {
  try {
    return await fn();
  } catch {
    unavailable.push(label);
    return null;
  }
}

export async function getDashboard(username) {
  return cache.wrap(`dashboard:${username.toLowerCase()}`, async () => {
    const unavailable = [];
    const [profile, stats, calendar, recent, contest, badges] = await Promise.all([
      safe("profile", () => fetchProfile(username), unavailable),
      safe("stats", () => fetchStats(username), unavailable),
      safe("calendar", () => fetchCalendar(username), unavailable),
      safe("recent", () => fetchRecent(username), unavailable),
      safe("contest", () => fetchContest(username), unavailable),
      safe("badges", () => fetchBadges(username), unavailable),
    ]);

    if (!profile) unavailable.push("profile:notFound");

    return {
      username,
      fetchedAt: new Date().toISOString(),
      profile,
      stats,
      calendar,
      recent: recent ?? [],
      contest,
      badges: badges ?? [],
      unavailable,
    };
  });
}

export function clearDashboardCache() {
  cache.clear();
}
