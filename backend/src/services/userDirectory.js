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

export async function listUsers({ q, sort = "solved", page = 1, limit = 50 } = {}) {
  const safeLimit = Math.min(Math.max(1, Math.floor(Number(limit) || 50)), 50);
  const safePage = Math.max(1, Math.floor(Number(page) || 1));
  const skip = (safePage - 1) * safeLimit;
  const trimmedQ = typeof q === "string" ? q.trim().slice(0, 64) : "";
  const filter = trimmedQ
    ? {
        $or: [
          { username: { $regex: trimmedQ.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
          { realName: { $regex: trimmedQ.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
        ],
      }
    : {};

  const sortStage =
    sort === "solved"
      ? { sortSolved: -1, createdAt: -1 }
      : sort === "ranking"
        ? { sortRanking: 1, createdAt: -1 }
        : { createdAt: -1 };

  const [facet] = await LeetCodeUser.aggregate([
    { $match: filter },
    {
      $lookup: {
        from: UserStatistics.collection.name,
        localField: "_id",
        foreignField: "userId",
        as: "statsArr",
      },
    },
    {
      $addFields: {
        statsDoc: { $arrayElemAt: ["$statsArr", 0] },
      },
    },
    {
      $addFields: {
        sortSolved: { $ifNull: ["$statsDoc.totalSolved", -1] },
        sortRanking: { $ifNull: ["$ranking", Number.MAX_SAFE_INTEGER] },
      },
    },
    { $sort: sortStage },
    {
      $facet: {
        items: [{ $skip: skip }, { $limit: safeLimit }],
        meta: [{ $count: "total" }],
      },
    },
  ]);

  const docs = facet?.items ?? [];
  const total = facet?.meta?.[0]?.total ?? 0;
  const users = docs.map((u) => serializeDirectoryUser(u, u.statsDoc ?? null));

  return { users, total, page: safePage, limit: safeLimit };
}
