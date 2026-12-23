import mongoose from "mongoose";
import {
  PlatformUser,
  LeetCodeConnection,
  LeetCodeUser,
  UserStatistics,
} from "../models/index.js";

export async function getDeveloperProfile(platformUserId) {
  if (!mongoose.Types.ObjectId.isValid(platformUserId)) return null;
  const u = await PlatformUser.findById(platformUserId).lean();
  if (!u || !u.profileVisible) return null;

  const conn = await LeetCodeConnection.findOne({ platformUserId: u._id }).lean();
  let leetcode = null;
  if (conn) {
    const dir = await LeetCodeUser.findOne({ username: conn.username }).lean();
    const s = dir ? await UserStatistics.findOne({ userId: dir._id }).lean() : null;
    leetcode = {
      username: conn.username,
      verified: Boolean(conn.verified),
      connectedAt: conn.connectedAt ? new Date(conn.connectedAt).toISOString() : new Date().toISOString(),
      stats: s
        ? {
            totalSolved: s.totalSolved,
            easySolved: s.easySolved,
            mediumSolved: s.mediumSolved,
            hardSolved: s.hardSolved,
            acceptanceRate: s.acceptanceRate ?? null,
            ranking: dir?.ranking ?? null,
            contestRating: s.contestRating ?? null,
          }
        : null,
    };
  }

  return {
    id: u._id.toString(),
    username: u.username,
    displayName: u.displayName,
    avatarUrl: u.avatarUrl ?? null,
    bio: u.bio ?? null,
    xp: u.xp ?? 0,
    level: u.level ?? "Bronze",
    rating: u.rating ?? 1200,
    streakCurrent: u.streakCurrent ?? 0,
    streakLongest: u.streakLongest ?? 0,
    createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : new Date().toISOString(),
    leetcode,
    matches: { total: 0, won: 0, lost: 0, winRate: null },
    achievements: [],
    recentMatches: [],
  };
}

export async function getDeveloperProfileByUsername(username) {
  if (typeof username !== "string" || !username.trim()) return null;
  const trimmed = username.trim();
  const u = await PlatformUser.findOne({
    $or: [{ usernameLower: trimmed.toLowerCase() }, { username: trimmed }],
  }).lean();
  if (!u) return null;
  return getDeveloperProfile(u._id.toString());
}
