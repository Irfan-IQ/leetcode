import { config } from "../config/env.js";
import {
  LeetCodeUser,
  UserStatistics,
  UserActivity,
  UserBadge,
  SyncLog,
  LeetCodeSubmission,
  LeetCodeConnection,
} from "../models/index.js";
import { fetchProfile } from "./profile.js";
import { fetchStats } from "./stats.js";
import { fetchCalendar } from "./activity.js";
import { fetchBadges } from "./badges.js";
import { fetchContest } from "./contest.js";
import { fetchRecent } from "./recent.js";
import { createLimiter, sleep } from "../utils/limit.js";
import { HttpError } from "./graphql/client.js";

const limit = createLimiter(config.syncConcurrency);

function parseBadgeDate(raw) {
  if (!raw) return null;
  const asNumber = Number(raw);
  if (Number.isFinite(asNumber) && asNumber > 0) {
    const d = new Date(asNumber * 1000);
    if (!isNaN(d.getTime())) return d;
  }
  const d = new Date(raw);
  return isNaN(d.getTime()) ? null : d;
}

async function withRetry(label, fn) {
  let lastErr;
  for (let attempt = 0; attempt < config.syncRetryLimit; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (err instanceof HttpError && err.status === 429) {
        await sleep(2000 * (attempt + 1));
      } else if (err instanceof HttpError && err.status >= 500) {
        await sleep(1000 * (attempt + 1));
      } else {
        break;
      }
    }
  }
  throw lastErr ?? new Error(`${label} failed`);
}

export async function syncUser(usernameOrId) {
  return limit(() => syncOne(usernameOrId));
}

async function syncOne({ username, userId }) {
  const start = Date.now();
  const user = userId
    ? await LeetCodeUser.findById(userId)
    : username
      ? await LeetCodeUser.findOne({ username })
      : null;
  if (!user) throw new Error("User not found in directory");

  const partial = [];
  try {
    const profile = await withRetry("profile", () => fetchProfile(user.username));
    if (!profile) {
      user.syncStatus = "error";
      user.syncError = "profile not found on LeetCode";
      user.lastSyncedAt = new Date();
      await user.save();

      await SyncLog.create({
        userId: user._id,
        username: user.username,
        status: "error",
        message: "profile not found",
        durationMs: Date.now() - start,
      });
      return { ok: false, userId: user._id.toString(), username: user.username, error: "profile not found", partial };
    }

    const [stats, calendar, badges, contest, recent] = await Promise.all([
      withRetry("stats", () => fetchStats(user.username)).catch(() => {
        partial.push("stats");
        return null;
      }),
      withRetry("calendar", () => fetchCalendar(user.username)).catch(() => {
        partial.push("calendar");
        return null;
      }),
      withRetry("badges", () => fetchBadges(user.username)).catch(() => {
        partial.push("badges");
        return [];
      }),
      withRetry("contest", () => fetchContest(user.username)).catch(() => {
        partial.push("contest");
        return null;
      }),
      withRetry("recent", () => fetchRecent(user.username, 20, true)).catch(() => {
        partial.push("recent");
        return null;
      }),
    ]);

    user.realName = profile.realName;
    user.avatar = profile.avatar;
    user.country = profile.country;
    user.ranking = profile.ranking;
    user.reputation = profile.reputation;
    user.lastSyncedAt = new Date();
    user.syncStatus = "ok";
    user.syncError = null;
    await user.save();

    if (stats) {
      await UserStatistics.findOneAndUpdate(
        { userId: user._id },
        {
          $set: {
            totalSolved: stats.solved.all,
            easySolved: stats.solved.easy,
            mediumSolved: stats.solved.medium,
            hardSolved: stats.solved.hard,
            totalEasy: stats.totals.easy,
            totalMedium: stats.totals.medium,
            totalHard: stats.totals.hard,
            totalSubmissions: stats.submissions.all,
            acceptedSubmissions: stats.acceptedSubmissions ?? 0,
            acceptanceRate: stats.acceptanceRate,
            contestRating: contest?.rating ?? null,
            contestsAttended: contest?.attended ?? null,
            globalRanking: contest?.globalRanking ?? null,
            topPercentage: contest?.topPercentage ?? null,
          },
        },
        { upsert: true, new: true }
      );
    }

    if (calendar?.points?.length) {
      const ops = calendar.points.map((p) => ({
        updateOne: {
          filter: { userId: user._id, activityDate: p.date },
          update: { $set: { submissionCount: p.count } },
          upsert: true,
        },
      }));
      await UserActivity.bulkWrite(ops, { ordered: false });
    }

    if (badges && badges.length) {
      const ops = badges.map((b) => ({
        updateOne: {
          filter: { userId: user._id, externalId: b.id },
          update: {
            $set: {
              name: b.name,
              displayName: b.displayName,
              icon: b.icon,
              description: b.hoverText,
              category: b.category,
            },
            $setOnInsert: {
              earnedAt: parseBadgeDate(b.earnedAt),
            },
          },
          upsert: true,
        },
      }));
      await UserBadge.bulkWrite(ops, { ordered: false });
    }

    if (recent && recent.length) {
      const subOps = recent.map((s) => ({
        updateOne: {
          filter: { leetcodeUserId: user._id, externalId: String(s.id) },
          update: {
            $setOnInsert: {
              title: s.title,
              titleSlug: s.titleSlug,
              status: "Accepted",
              submittedAt: new Date(s.submittedAt),
              observedAt: new Date(),
              verified: true,
            },
            ...(s.difficulty ? { $set: { difficulty: s.difficulty } } : {}),
          },
          upsert: true,
        },
      }));
      await LeetCodeSubmission.bulkWrite(subOps, { ordered: false });
    }

    await LeetCodeConnection.updateMany(
      { username: user.username },
      {
        $set: {
          lastSyncedAt: new Date(),
          ...(recent !== null
            ? {
                lastSubmissionSyncAt: new Date(),
                submissionDataStatus: "verified",
              }
            : { submissionDataStatus: "partial" }),
        },
      }
    );

    await SyncLog.create({
      userId: user._id,
      username: user.username,
      status: "ok",
      message: partial.length ? `partial: ${partial.join(",")}` : null,
      durationMs: Date.now() - start,
    });

    return { ok: true, userId: user._id.toString(), username: user.username, partial };
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown";
    user.syncStatus = "error";
    user.syncError = message;
    user.lastSyncedAt = new Date();
    await user.save();

    await SyncLog.create({
      userId: user._id,
      username: user.username,
      status: "error",
      message,
      durationMs: Date.now() - start,
    });
    return { ok: false, userId: user._id.toString(), username: user.username, error: message, partial };
  }
}
