import mongoose from "mongoose";
import {
  LeetCodeSubmission,
  LeetCodeUser,
  UserStatistics,
  UserActivity,
  UserBadge,
} from "../models/index.js";

export async function assembleDashboard(userId) {
  if (!mongoose.Types.ObjectId.isValid(userId)) return null;

  const u = await LeetCodeUser.findById(userId).lean();
  if (!u) return null;

  const [statistics, badges, activity, recentDocs] = await Promise.all([
    UserStatistics.findOne({ userId: u._id }).lean(),
    UserBadge.find({ userId: u._id }).lean(),
    UserActivity.find({ userId: u._id }).sort({ activityDate: 1 }).lean(),
    LeetCodeSubmission.find({ leetcodeUserId: u._id, status: "Accepted" })
      .sort({ submittedAt: -1 })
      .limit(15)
      .lean(),
  ]);

  const unavailable = [];
  const stats = statistics
    ? {
        solved: {
          all: statistics.totalSolved,
          easy: statistics.easySolved,
          medium: statistics.mediumSolved,
          hard: statistics.hardSolved,
        },
        submissions: {
          all: statistics.totalSubmissions,
          easy: 0,
          medium: 0,
          hard: 0,
        },
        totals: {
          easy: statistics.totalEasy,
          medium: statistics.totalMedium,
          hard: statistics.totalHard,
          total: statistics.totalEasy + statistics.totalMedium + statistics.totalHard,
        },
        acceptanceRate: statistics.acceptanceRate ?? null,
      }
    : null;
  if (!stats) unavailable.push("stats");

  const calendar =
    activity.length > 0
      ? {
          totalActiveDays: activity.filter((a) => a.submissionCount > 0).length,
          streak: null,
          activeYears: null,
          points: activity.map((a) => ({ date: a.activityDate, count: a.submissionCount })),
        }
      : null;
  if (!calendar) unavailable.push("calendar");

  const recent = recentDocs.map((s) => ({
    id: s.externalId,
    title: s.title,
    titleSlug: s.titleSlug,
    submittedAt: new Date(s.submittedAt).toISOString(),
    difficulty: s.difficulty ?? null,
  }));

  const contest =
    statistics && statistics.contestsAttended !== null && statistics.contestsAttended !== undefined
      ? {
          attended: statistics.contestsAttended,
          rating: statistics.contestRating ?? null,
          globalRanking: statistics.globalRanking ?? null,
          totalParticipants: null,
          topPercentage: statistics.topPercentage ?? null,
          badge: null,
        }
      : null;

  return {
    username: u.username,
    fetchedAt: (u.lastSyncedAt ?? u.updatedAt ?? new Date()).toISOString(),
    profile: {
      username: u.username,
      realName: u.realName ?? null,
      avatar: u.avatar ?? null,
      ranking: u.ranking ?? null,
      reputation: u.reputation ?? null,
      country: u.country ?? null,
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
    badges: badges.map((b) => ({
      id: b.externalId,
      name: b.name,
      displayName: b.displayName ?? null,
      icon: b.icon ?? null,
      hoverText: b.description ?? null,
      category: b.category ?? null,
      earnedAt: b.earnedAt ? new Date(b.earnedAt).toISOString() : null,
    })),
    unavailable,
  };
}
