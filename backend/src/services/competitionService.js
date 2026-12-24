import {
  Competition,
  CompetitionResult,
  LeetCodeConnection,
  LeetCodeSubmission,
  LeetCodeUser,
  PlatformUser,
  Room,
  RoomMember,
} from "../models/index.js";
import { emitRoomUpdate } from "../sockets/index.js";

function validTimeZone(tz) {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz || "UTC" });
    return tz || "UTC";
  } catch {
    return "UTC";
  }
}

function getDateParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const map = {};
  for (const p of parts) {
    if (p.type !== "literal") map[p.type] = Number(p.value);
  }
  return map;
}

function tzOffsetMs(date, timeZone) {
  const p = getDateParts(date, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour === 24 ? 0 : p.hour, p.minute, p.second);
  return asUtc - date.getTime();
}

function localMidnightUtc(year, month, day, timeZone) {
  const targetUtc = Date.UTC(year, month - 1, day, 0, 0, 0);
  let ts = targetUtc;
  for (let i = 0; i < 3; i++) {
    const offset = tzOffsetMs(new Date(ts), timeZone);
    const next = targetUtc - offset;
    if (next === ts) break;
    ts = next;
  }
  return new Date(ts);
}

export function getDailyWindow(now = new Date(), rawTz = "UTC") {
  const tz = validTimeZone(rawTz);
  const p = getDateParts(now, tz);
  const periodKey = `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
  const startsAt = localMidnightUtc(p.year, p.month, p.day, tz);
  const endsAt = localMidnightUtc(p.year, p.month, p.day + 1, tz);
  return { type: "daily", periodKey, timezone: tz, startsAt, endsAt };
}

export function getWeeklyWindow(now = new Date(), rawTz = "UTC") {
  const tz = validTimeZone(rawTz);
  const p = getDateParts(now, tz);
  const d = new Date(Date.UTC(p.year, p.month - 1, p.day));
  // ISO week: Monday = 0 .. Sunday = 6
  const dow = (d.getUTCDay() + 6) % 7;
  const monday = new Date(d);
  monday.setUTCDate(d.getUTCDate() - dow);
  const nextMonday = new Date(monday);
  nextMonday.setUTCDate(monday.getUTCDate() + 7);

  // Compute ISO week number
  const thursday = new Date(monday);
  thursday.setUTCDate(monday.getUTCDate() + 3);
  const jan4 = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 4));
  const weekNo = 1 + Math.round(((thursday - jan4) / 86400000 - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
  const periodKey = `${thursday.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;

  const startsAt = localMidnightUtc(monday.getUTCFullYear(), monday.getUTCMonth() + 1, monday.getUTCDate(), tz);
  const endsAt = localMidnightUtc(nextMonday.getUTCFullYear(), nextMonday.getUTCMonth() + 1, nextMonday.getUTCDate(), tz);
  return { type: "weekly", periodKey, timezone: tz, startsAt, endsAt };
}

/**
 * Tie-breaker order:
 * 1. Higher unique problems solved
 * 2. More Hard problems solved
 * 3. More Medium problems solved
 * 4. Earlier timestamp of reaching final score
 * If still tied -> joint rank / joint winners
 */
function sortAndRank(rows) {
  rows.sort((a, b) => {
    if (b.solvedCount !== a.solvedCount) return b.solvedCount - a.solvedCount;
    if (b.hardCount !== a.hardCount) return b.hardCount - a.hardCount;
    if (b.mediumCount !== a.mediumCount) return b.mediumCount - a.mediumCount;
    const ta = a.lastSolveAt ? new Date(a.lastSolveAt).getTime() : Number.MAX_SAFE_INTEGER;
    const tb = b.lastSolveAt ? new Date(b.lastSolveAt).getTime() : Number.MAX_SAFE_INTEGER;
    return ta - tb;
  });

  let rank = 1;
  for (let i = 0; i < rows.length; i++) {
    if (i > 0) {
      const prev = rows[i - 1];
      const curr = rows[i];
      const same =
        prev.solvedCount === curr.solvedCount &&
        prev.hardCount === curr.hardCount &&
        prev.mediumCount === curr.mediumCount &&
        (prev.lastSolveAt?.getTime?.() ?? null) === (curr.lastSolveAt?.getTime?.() ?? null);
      if (!same) rank = i + 1;
    }
    rows[i].rank = rank;
  }

  return rows;
}

export async function computeRoomLeaderboard(room, members, usersById, connsByUserId, lcUsersById, { type, window }) {
  const rows = [];
  const staleMs = 6 * 60 * 60 * 1000;
  const now = Date.now();
  const effectiveEnd = window ? window.endsAt : new Date(now);

  // Collect per-member match windows so we run ONE batched aggregation instead of N queries
  const matchClauses = [];
  const metaByUserId = new Map();

  for (const m of members) {
    const uid = m.userId.toString();
    const u = usersById.get(uid);
    if (!u) continue;
    const conn = connsByUserId.get(uid) ?? null;
    const lcUser = conn?.leetcodeUserId ? lcUsersById.get(conn.leetcodeUserId.toString()) ?? null : null;

    let effectiveStart = window ? window.startsAt : (room.allowHistoricalScoring ? new Date(0) : m.joinedAt);
    if (window && !room.allowHistoricalScoring && m.joinedAt > effectiveStart) {
      effectiveStart = m.joinedAt;
    }

    let dataStatus = "unlinked";
    let dataComplete = false;
    if (lcUser) {
      const lastSync = conn?.lastSubmissionSyncAt ?? lcUser.lastSyncedAt ?? null;
      const isStale = !lastSync || now - new Date(lastSync).getTime() > staleMs;
      dataComplete = Boolean(lastSync && !isStale && conn?.submissionDataStatus === "verified");
      dataStatus = !lastSync ? "never_synced" : isStale ? "stale" : conn?.submissionDataStatus ?? "verified";
      matchClauses.push({
        leetcodeUserId: lcUser._id,
        submittedAt: { $gte: effectiveStart, $lt: effectiveEnd },
      });
    }

    metaByUserId.set(uid, { m, u, conn, lcUser, dataStatus, dataComplete });
  }

  const statsByLcId = new Map();
  if (matchClauses.length > 0) {
    const agg = await LeetCodeSubmission.aggregate([
      { $match: { status: "Accepted", $or: matchClauses } },
      { $sort: { submittedAt: 1 } },
      {
        $group: {
          _id: { lcId: "$leetcodeUserId", slug: "$titleSlug" },
          difficulty: { $first: "$difficulty" },
          firstSolvedAt: { $first: "$submittedAt" },
        },
      },
      {
        $group: {
          _id: "$_id.lcId",
          solvedCount: { $sum: 1 },
          easyCount: { $sum: { $cond: [{ $eq: ["$difficulty", "Easy"] }, 1, 0] } },
          mediumCount: { $sum: { $cond: [{ $eq: ["$difficulty", "Medium"] }, 1, 0] } },
          hardCount: { $sum: { $cond: [{ $eq: ["$difficulty", "Hard"] }, 1, 0] } },
          lastSolveAt: { $max: "$firstSolvedAt" },
        },
      },
    ]);
    for (const row of agg) {
      statsByLcId.set(row._id.toString(), row);
    }
  }

  for (const [uid, { m, u, conn, lcUser, dataStatus, dataComplete }] of metaByUserId) {
    const aggRow = lcUser ? statsByLcId.get(lcUser._id.toString()) : null;
    rows.push({
      userId: uid,
      username: u.username,
      displayName: u.displayName,
      avatarUrl: u.avatarUrl ?? null,
      leetcodeUsername: conn?.username ?? null,
      leetcodeVerified: Boolean(conn?.verified),
      role: m.role,
      joinedAt: m.joinedAt.toISOString(),
      dailyWins: m.dailyWins ?? 0,
      weeklyWins: m.weeklyWins ?? 0,
      xp: u.xp ?? 0,
      level: u.level ?? "Bronze",
      rating: u.rating ?? 1200,
      solvedCount: aggRow?.solvedCount ?? 0,
      easyCount: aggRow?.easyCount ?? 0,
      mediumCount: aggRow?.mediumCount ?? 0,
      hardCount: aggRow?.hardCount ?? 0,
      lastSolveAt: aggRow?.lastSolveAt ?? null,
      dataStatus,
      dataComplete,
      lastSyncedAt: lcUser?.lastSyncedAt ? new Date(lcUser.lastSyncedAt).toISOString() : null,
      rank: 1,
    });
  }

  sortAndRank(rows);

  return {
    type,
    periodKey: window?.periodKey ?? "all-time",
    timezone: room.timezone || "UTC",
    startsAt: window?.startsAt?.toISOString() ?? null,
    endsAt: window?.endsAt?.toISOString() ?? null,
    entries: rows.map((r) => ({
      ...r,
      lastSolveAt: r.lastSolveAt ? new Date(r.lastSolveAt).toISOString() : null,
    })),
  };
}

export async function finalizeExpiredCompetitions() {
  const now = new Date();
  const rooms = await Room.find().lean();

  for (const room of rooms) {
    const types = room.competitionType === "both" ? ["daily", "weekly"] : [room.competitionType];
    const members = await RoomMember.find({ roomId: room._id }).lean();
    if (!members.length) continue;

    const userIds = members.map((m) => m.userId);
    const [users, conns] = await Promise.all([
      PlatformUser.find({ _id: { $in: userIds } }).lean(),
      LeetCodeConnection.find({ platformUserId: { $in: userIds } }).lean(),
    ]);
    const lcIds = conns.map((c) => c.leetcodeUserId).filter(Boolean);
    const lcUsers = await LeetCodeUser.find({ _id: { $in: lcIds } }).lean();

    const usersById = new Map(users.map((u) => [u._id.toString(), u]));
    const connsByUserId = new Map(conns.map((c) => [c.platformUserId.toString(), c]));
    const lcUsersById = new Map(lcUsers.map((u) => [u._id.toString(), u]));

    for (const type of types) {
      const currentWindow = type === "daily" ? getDailyWindow(now, room.timezone) : getWeeklyWindow(now, room.timezone);

      // Ensure current active competition document exists
      await Competition.findOneAndUpdate(
        { roomId: room._id, type, periodKey: currentWindow.periodKey },
        {
          $setOnInsert: {
            timezone: currentWindow.timezone,
            startsAt: currentWindow.startsAt,
            endsAt: currentWindow.endsAt,
            status: "active",
          },
        },
        { upsert: true }
      );

      // Finalize any past active competitions idempotently
      const expired = await Competition.find({
        roomId: room._id,
        type,
        status: "active",
        endsAt: { $lte: now },
      });

      for (const comp of expired) {
        const eligibleMembers = members.filter(
          (m) => new Date(m.joinedAt).getTime() <= new Date(comp.endsAt).getTime()
        );
        const board = await computeRoomLeaderboard(
          room,
          eligibleMembers,
          usersById,
          connsByUserId,
          lcUsersById,
          {
            type,
            window: { startsAt: comp.startsAt, endsAt: comp.endsAt, periodKey: comp.periodKey },
          }
        );

        const topSolved = board.entries[0]?.solvedCount ?? 0;
        const winners = topSolved > 0 ? board.entries.filter((e) => e.rank === 1) : [];
        const isJoint = winners.length > 1;

        for (const entry of board.entries) {
          const isWinner = topSolved > 0 && entry.rank === 1;
          const resultDoc = await CompetitionResult.findOneAndUpdate(
            { competitionId: comp._id, userId: entry.userId },
            {
              $setOnInsert: {
                rank: entry.rank,
                solvedCount: entry.solvedCount,
                easyCount: entry.easyCount,
                mediumCount: entry.mediumCount,
                hardCount: entry.hardCount,
                lastSolveAt: entry.lastSolveAt ? new Date(entry.lastSolveAt) : null,
                isWinner,
                isJointWinner: isWinner && isJoint,
                dataComplete: entry.dataComplete,
              },
            },
            { upsert: true, includeResultMetadata: true }
          );

          const inserted = resultDoc?.lastErrorObject?.updatedExisting === false;
          if (isWinner && inserted) {
            await RoomMember.updateOne(
              { roomId: room._id, userId: entry.userId },
              { $inc: type === "daily" ? { dailyWins: 1 } : { weeklyWins: 1 } }
            );
          }
        }

        comp.status = "finalized";
        comp.finalizedAt = now;
        await comp.save();
        emitRoomUpdate(room._id.toString(), "room:updated", { reason: "competition_finalized" });
      }
    }
  }
}

export async function getRoomCompetitionHistory(roomId, limit = 20) {
  const comps = await Competition.find({ roomId, status: "finalized" })
    .sort({ endsAt: -1 })
    .limit(limit)
    .lean();

  if (!comps.length) return [];

  const compIds = comps.map((c) => c._id);
  const results = await CompetitionResult.find({ competitionId: { $in: compIds } })
    .sort({ rank: 1 })
    .lean();
  const userIds = Array.from(new Set(results.map((r) => r.userId.toString())));
  const users = await PlatformUser.find({ _id: { $in: userIds } })
    .select("username displayName avatarUrl")
    .lean();
  const userMap = new Map(users.map((u) => [u._id.toString(), u]));

  const resultsByComp = new Map();
  for (const r of results) {
    const cid = r.competitionId.toString();
    if (!resultsByComp.has(cid)) resultsByComp.set(cid, []);
    const u = userMap.get(r.userId.toString());
    resultsByComp.get(cid).push({
      userId: r.userId.toString(),
      username: u?.username ?? "unknown",
      displayName: u?.displayName ?? "Unknown",
      avatarUrl: u?.avatarUrl ?? null,
      rank: r.rank,
      solvedCount: r.solvedCount,
      easyCount: r.easyCount,
      mediumCount: r.mediumCount,
      hardCount: r.hardCount,
      isWinner: r.isWinner,
      isJointWinner: r.isJointWinner,
    });
  }

  return comps.map((c) => {
    const list = resultsByComp.get(c._id.toString()) ?? [];
    const winners = list.filter((x) => x.isWinner);
    const runnerUp = list.find((x) => x.rank === 2) ?? null;
    return {
      id: c._id.toString(),
      type: c.type,
      periodKey: c.periodKey,
      timezone: c.timezone,
      startsAt: c.startsAt.toISOString(),
      endsAt: c.endsAt.toISOString(),
      finalizedAt: c.finalizedAt?.toISOString() ?? null,
      winners,
      runnerUp,
      results: list,
    };
  });
}
