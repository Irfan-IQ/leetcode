import { z } from "zod";
import { LeetCodeUser, UserStatistics } from "../models/index.js";
import { fetchProfile } from "./profile.js";
import { syncUser } from "./sync.js";

export const usernameSchema = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .regex(/^[A-Za-z0-9_-]+$/u, "username may only contain letters, digits, hyphens and underscores");

export class DuplicateUserError extends Error {}
export class UserNotFoundOnLeetCodeError extends Error {}

export function serializeDirectoryUser(u, stats = null) {
  return {
    id: u._id.toString(),
    username: u.username,
    realName: u.realName ?? null,
    avatar: u.avatar ?? null,
    country: u.country ?? null,
    ranking: u.ranking ?? null,
    reputation: u.reputation ?? null,
    lastSyncedAt: u.lastSyncedAt ? u.lastSyncedAt.toISOString() : null,
    syncStatus: u.syncStatus ?? null,
    syncError: u.syncError ?? null,
    createdAt: u.createdAt ? u.createdAt.toISOString() : null,
    updatedAt: u.updatedAt ? u.updatedAt.toISOString() : null,
    statistics: stats
      ? {
          id: stats._id.toString(),
          userId: stats.userId.toString(),
          totalSolved: stats.totalSolved,
          easySolved: stats.easySolved,
          mediumSolved: stats.mediumSolved,
          hardSolved: stats.hardSolved,
          totalEasy: stats.totalEasy,
          totalMedium: stats.totalMedium,
          totalHard: stats.totalHard,
          totalSubmissions: stats.totalSubmissions,
          acceptedSubmissions: stats.acceptedSubmissions,
          acceptanceRate: stats.acceptanceRate ?? null,
          contestRating: stats.contestRating ?? null,
          contestsAttended: stats.contestsAttended ?? null,
          globalRanking: stats.globalRanking ?? null,
          topPercentage: stats.topPercentage ?? null,
          updatedAt: stats.updatedAt ? stats.updatedAt.toISOString() : null,
        }
      : null,
  };
}

export async function addUser(usernameInput) {
  const username = usernameSchema.parse(usernameInput);

  const existing = await LeetCodeUser.findOne({ username });
  if (existing) throw new DuplicateUserError(`User "${username}" is already in the directory`);

  const profile = await fetchProfile(username);
  if (!profile) throw new UserNotFoundOnLeetCodeError(`LeetCode user "${username}" not found`);

  const created = await LeetCodeUser.create({
    username: profile.username,
    realName: profile.realName,
    avatar: profile.avatar,
    country: profile.country,
    ranking: profile.ranking,
    reputation: profile.reputation,
    syncStatus: "pending",
  });

  syncUser({ userId: created._id.toString() }).catch(() => {});
  return serializeDirectoryUser(created, null);
}

export async function listUsers({ q, sort = "solved" } = {}) {
  const filter = q
    ? {
        $or: [
          { username: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
          { realName: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
        ],
      }
    : {};

  const users = await LeetCodeUser.find(filter).lean();
  const userIds = users.map((u) => u._id);
  const statsDocs = await UserStatistics.find({ userId: { $in: userIds } }).lean();
  const statsByUserId = new Map(statsDocs.map((s) => [s.userId.toString(), s]));

  const combined = users.map((u) => serializeDirectoryUser(u, statsByUserId.get(u._id.toString()) ?? null));

  combined.sort((a, b) => {
    if (sort === "solved") {
      return (b.statistics?.totalSolved ?? -1) - (a.statistics?.totalSolved ?? -1);
    }
    if (sort === "ranking") {
      const ar = a.ranking ?? Number.MAX_SAFE_INTEGER;
      const br = b.ranking ?? Number.MAX_SAFE_INTEGER;
      return ar - br;
    }
    return new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime();
  });

  return combined;
}
