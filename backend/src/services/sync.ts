import { prisma } from "../db";
import { config } from "../config";
import { fetchProfile } from "./profile";
import { fetchStats } from "./stats";
import { fetchCalendar } from "./activity";
import { fetchBadges } from "./badges";
import { fetchContest } from "./contest";
import { createLimiter, sleep } from "../util/limit";
import { HttpError } from "../graphql/client";

const limit = createLimiter(config.syncConcurrency);

function parseBadgeDate(raw: string | null): Date | null {
  if (!raw) return null;
  const asNumber = Number(raw);
  if (Number.isFinite(asNumber) && asNumber > 0) {
    const d = new Date(asNumber * 1000);
    if (!isNaN(d.getTime())) return d;
  }
  const d = new Date(raw);
  return isNaN(d.getTime()) ? null : d;
}

async function withRetry<T>(label: string, fn: () => Promise<T>): Promise<T> {
  let lastErr: unknown;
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

export interface SyncResult {
  ok: boolean;
  userId: string;
  username: string;
  error?: string;
  partial: string[];
}

export async function syncUser(usernameOrId: { username?: string; userId?: string }): Promise<SyncResult> {
  return limit(() => syncOne(usernameOrId));
}

async function syncOne({ username, userId }: { username?: string; userId?: string }): Promise<SyncResult> {
  const start = Date.now();
  const user = userId
    ? await prisma.leetCodeUser.findUnique({ where: { id: userId } })
    : username
      ? await prisma.leetCodeUser.findUnique({ where: { username } })
      : null;
  if (!user) throw new Error("User not found in directory");

  const partial: string[] = [];
  try {
    const profile = await withRetry("profile", () => fetchProfile(user.username));
    if (!profile) {
      await prisma.leetCodeUser.update({
        where: { id: user.id },
        data: { syncStatus: "error", syncError: "profile not found on LeetCode", lastSyncedAt: new Date() },
      });
      await prisma.syncLog.create({
        data: {
          userId: user.id,
          username: user.username,
          status: "error",
          message: "profile not found",
          durationMs: Date.now() - start,
        },
      });
      return { ok: false, userId: user.id, username: user.username, error: "profile not found", partial };
    }

    const [stats, calendar, badges, contest] = await Promise.all([
      withRetry("stats", () => fetchStats(user.username)).catch((e) => {
        partial.push("stats");
        return null;
      }),
      withRetry("calendar", () => fetchCalendar(user.username)).catch((e) => {
        partial.push("calendar");
        return null;
      }),
      withRetry("badges", () => fetchBadges(user.username)).catch((e) => {
        partial.push("badges");
        return [];
      }),
      withRetry("contest", () => fetchContest(user.username)).catch((e) => {
        partial.push("contest");
        return null;
      }),
    ]);

    await prisma.$transaction(async (tx) => {
      await tx.leetCodeUser.update({
        where: { id: user.id },
        data: {
          realName: profile.realName,
          avatar: profile.avatar,
          country: profile.country,
          ranking: profile.ranking,
          reputation: profile.reputation,
          lastSyncedAt: new Date(),
          syncStatus: "ok",
          syncError: null,
        },
      });

      if (stats) {
        const accepted = stats.solved.all;
        const total = stats.submissions.all;
        await tx.userStatistics.upsert({
          where: { userId: user.id },
          create: {
            userId: user.id,
            totalSolved: accepted,
            easySolved: stats.solved.easy,
            mediumSolved: stats.solved.medium,
            hardSolved: stats.solved.hard,
            totalEasy: stats.totals.easy,
            totalMedium: stats.totals.medium,
            totalHard: stats.totals.hard,
            totalSubmissions: total,
            acceptedSubmissions: stats.submissions.all,
            acceptanceRate: stats.acceptanceRate,
            contestRating: contest?.rating ?? null,
            contestsAttended: contest?.attended ?? null,
            globalRanking: contest?.globalRanking ?? null,
            topPercentage: contest?.topPercentage ?? null,
          },
          update: {
            totalSolved: accepted,
            easySolved: stats.solved.easy,
            mediumSolved: stats.solved.medium,
            hardSolved: stats.solved.hard,
            totalEasy: stats.totals.easy,
            totalMedium: stats.totals.medium,
            totalHard: stats.totals.hard,
            totalSubmissions: total,
            acceptedSubmissions: stats.submissions.all,
            acceptanceRate: stats.acceptanceRate,
            contestRating: contest?.rating ?? null,
            contestsAttended: contest?.attended ?? null,
            globalRanking: contest?.globalRanking ?? null,
            topPercentage: contest?.topPercentage ?? null,
          },
        });
      }

      if (calendar?.points?.length) {
        for (const p of calendar.points) {
          await tx.userActivity.upsert({
            where: { userId_activityDate: { userId: user.id, activityDate: p.date } },
            create: { userId: user.id, activityDate: p.date, submissionCount: p.count },
            update: { submissionCount: p.count },
          });
        }
      }

      if (badges && badges.length) {
        const seenIds = new Set<string>();
        for (const b of badges) {
          seenIds.add(b.id);
          await tx.userBadge.upsert({
            where: { userId_externalId: { userId: user.id, externalId: b.id } },
            create: {
              userId: user.id,
              externalId: b.id,
              name: b.name,
              displayName: b.displayName,
              icon: b.icon,
              description: b.hoverText,
              category: b.category,
              earnedAt: parseBadgeDate(b.earnedAt),
            },
            update: {
              name: b.name,
              displayName: b.displayName,
              icon: b.icon,
              description: b.hoverText,
              category: b.category,
            },
          });
        }
      }
    });

    await prisma.syncLog.create({
      data: {
        userId: user.id,
        username: user.username,
        status: partial.length ? "ok" : "ok",
        message: partial.length ? `partial: ${partial.join(",")}` : null,
        durationMs: Date.now() - start,
      },
    });

    return { ok: true, userId: user.id, username: user.username, partial };
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown";
    await prisma.leetCodeUser.update({
      where: { id: user.id },
      data: { syncStatus: "error", syncError: message, lastSyncedAt: new Date() },
    });
    await prisma.syncLog.create({
      data: {
        userId: user.id,
        username: user.username,
        status: "error",
        message,
        durationMs: Date.now() - start,
      },
    });
    return { ok: false, userId: user.id, username: user.username, error: message, partial };
  }
}
