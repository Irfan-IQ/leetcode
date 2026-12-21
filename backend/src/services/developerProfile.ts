import { prisma } from "../db";

export interface DeveloperProfile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  xp: number;
  level: string;
  rating: number;
  streakCurrent: number;
  streakLongest: number;
  createdAt: string;
  leetcode: {
    username: string;
    verified: boolean;
    connectedAt: string;
    stats: {
      totalSolved: number;
      easySolved: number;
      mediumSolved: number;
      hardSolved: number;
      acceptanceRate: number | null;
      ranking: number | null;
      contestRating: number | null;
    } | null;
  } | null;
  matches: {
    total: number;
    won: number;
    lost: number;
    winRate: number | null;
  };
  achievements: unknown[];
  recentMatches: unknown[];
}

export async function getDeveloperProfile(platformUserId: string): Promise<DeveloperProfile | null> {
  const u = await prisma.platformUser.findUnique({
    where: { id: platformUserId },
    include: {
      leetcodeConnection: true,
    },
  });
  if (!u) return null;
  if (!u.profileVisible) return null;

  let leetcode: DeveloperProfile["leetcode"] = null;
  if (u.leetcodeConnection) {
    const dir = await prisma.leetCodeUser.findUnique({
      where: { username: u.leetcodeConnection.username },
      include: { statistics: true },
    });
    const s = dir?.statistics;
    leetcode = {
      username: u.leetcodeConnection.username,
      verified: u.leetcodeConnection.verified,
      connectedAt: u.leetcodeConnection.connectedAt.toISOString(),
      stats: s
        ? {
            totalSolved: s.totalSolved,
            easySolved: s.easySolved,
            mediumSolved: s.mediumSolved,
            hardSolved: s.hardSolved,
            acceptanceRate: s.acceptanceRate,
            ranking: dir?.ranking ?? null,
            contestRating: s.contestRating,
          }
        : null,
    };
  }

  return {
    id: u.id,
    username: u.username,
    displayName: u.displayName,
    avatarUrl: u.avatarUrl,
    bio: u.bio,
    xp: u.xp,
    level: u.level,
    rating: u.rating,
    streakCurrent: u.streakCurrent,
    streakLongest: u.streakLongest,
    createdAt: u.createdAt.toISOString(),
    leetcode,
    matches: { total: 0, won: 0, lost: 0, winRate: null },
    achievements: [],
    recentMatches: [],
  };
}

export async function getDeveloperProfileByUsername(username: string): Promise<DeveloperProfile | null> {
  const u = await prisma.platformUser.findUnique({ where: { username } });
  if (!u) return null;
  return getDeveloperProfile(u.id);
}
