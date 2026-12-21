import { prisma } from "../db";
import { fetchRecent } from "./recent";
import { DashboardPayload } from "../types";

export async function assembleDashboard(userId: string): Promise<DashboardPayload | null> {
  const u = await prisma.leetCodeUser.findUnique({
    where: { id: userId },
    include: {
      statistics: true,
      badges: true,
      activity: { orderBy: { activityDate: "asc" } },
    },
  });
  if (!u) return null;

  const unavailable: string[] = [];
  const stats = u.statistics
    ? {
        solved: {
          all: u.statistics.totalSolved,
          easy: u.statistics.easySolved,
          medium: u.statistics.mediumSolved,
          hard: u.statistics.hardSolved,
        },
        submissions: {
          all: u.statistics.totalSubmissions,
          easy: 0,
          medium: 0,
          hard: 0,
        },
        totals: {
          easy: u.statistics.totalEasy,
          medium: u.statistics.totalMedium,
          hard: u.statistics.totalHard,
          total: u.statistics.totalEasy + u.statistics.totalMedium + u.statistics.totalHard,
        },
        acceptanceRate: u.statistics.acceptanceRate,
      }
    : null;
  if (!stats) unavailable.push("stats");

  const calendar =
    u.activity.length > 0
      ? {
          totalActiveDays: u.activity.filter((a) => a.submissionCount > 0).length,
          streak: null,
          activeYears: null,
          points: u.activity.map((a) => ({ date: a.activityDate, count: a.submissionCount })),
        }
      : null;
  if (!calendar) unavailable.push("calendar");

  let recent: DashboardPayload["recent"] = [];
  try {
    recent = await fetchRecent(u.username, 15, true);
  } catch {
    unavailable.push("recent");
  }

  const contest =
    u.statistics && u.statistics.contestsAttended !== null
      ? {
          attended: u.statistics.contestsAttended,
          rating: u.statistics.contestRating,
          globalRanking: u.statistics.globalRanking,
          totalParticipants: null,
          topPercentage: u.statistics.topPercentage,
          badge: null,
        }
      : null;

  return {
    username: u.username,
    fetchedAt: (u.lastSyncedAt ?? u.updatedAt).toISOString(),
    profile: {
      username: u.username,
      realName: u.realName,
      avatar: u.avatar,
      ranking: u.ranking,
      reputation: u.reputation,
      country: u.country,
      aboutMe: null,
      school: null,
      company: null,
      jobTitle: null,
      githubUrl: null,
      twitterUrl: null,
      linkedinUrl: null,
    },
    stats,
    calendar,
    recent,
    contest,
    badges: u.badges.map((b) => ({
      id: b.externalId,
      name: b.name,
      displayName: b.displayName,
      icon: b.icon,
      hoverText: b.description,
      category: b.category,
      earnedAt: b.earnedAt ? b.earnedAt.toISOString() : null,
    })),
    unavailable,
  };
}
