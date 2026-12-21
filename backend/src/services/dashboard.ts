import { TtlCache } from "../cache";
import { config } from "../config";
import { DashboardPayload } from "../types";
import { fetchProfile } from "./profile";
import { fetchStats } from "./stats";
import { fetchCalendar } from "./activity";
import { fetchRecent } from "./recent";
import { fetchContest } from "./contest";
import { fetchBadges } from "./badges";

const cache = new TtlCache(config.cacheTtlSeconds);

async function safe<T>(label: string, fn: () => Promise<T>, unavailable: string[]): Promise<T | null> {
  try {
    return await fn();
  } catch (err) {
    unavailable.push(label);
    return null;
  }
}

export async function getDashboard(username: string): Promise<DashboardPayload> {
  return cache.wrap(`dashboard:${username}`, async () => {
    const unavailable: string[] = [];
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
