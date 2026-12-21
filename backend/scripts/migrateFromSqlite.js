/**
 * One-time, idempotent migration script: SQLite (backend/prisma/dev.db) -> MongoDB (Mongoose).
 *
 * Does NOT modify or delete the source SQLite database.
 * Usage:
 *   cd backend && npm run migrate:sqlite
 *   (requires sqlite3 CLI and MONGODB_URI in backend/.env)
 */
import { execFileSync } from "child_process";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import {
  PlatformUser,
  LeetCodeUser,
  LeetCodeConnection,
  UserStatistics,
  UserActivity,
  UserBadge,
  SyncLog,
} from "../src/models/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SQLITE_PATH = process.env.SQLITE_PATH || path.resolve(__dirname, "../prisma/dev.db");

function readTable(tableName) {
  try {
    const out = execFileSync("sqlite3", ["-json", SQLITE_PATH, `SELECT * FROM "${tableName}";`], {
      encoding: "utf8",
      maxBuffer: 50 * 1024 * 1024,
    }).trim();
    if (!out) return [];
    return JSON.parse(out);
  } catch (err) {
    console.warn(`[migrate] skipping table "${tableName}": ${err.message.split("\n")[0]}`);
    return [];
  }
}

function toDate(val) {
  if (val === null || val === undefined || val === "") return null;
  if (typeof val === "number") return new Date(val);
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
}

async function run() {
  if (!fs.existsSync(SQLITE_PATH)) {
    console.error(`[migrate] SQLite database not found at: ${SQLITE_PATH}`);
    process.exit(1);
  }

  console.log(`[migrate] Source SQLite: ${SQLITE_PATH}`);
  await connectDatabase();

  const stats = {};
  const record = (name, ok = 0, failed = 0) => {
    stats[name] = { ok, failed };
  };

  // 1. PlatformUser
  const platformUsers = readTable("PlatformUser");
  const platformUserIdMap = new Map();
  let ok = 0, fail = 0;
  for (const row of platformUsers) {
    try {
      const doc = await PlatformUser.findOneAndUpdate(
        { email: String(row.email).toLowerCase() },
        {
          $setOnInsert: {
            legacyId: row.id,
            email: String(row.email).toLowerCase(),
            username: row.username,
            displayName: row.displayName,
            passwordHash: row.passwordHash,
            avatarUrl: row.avatarUrl ?? null,
            bio: row.bio ?? null,
            profileVisible: Boolean(row.profileVisible ?? 1),
            friendsOpen: Boolean(row.friendsOpen ?? 1),
            xp: Number(row.xp ?? 0),
            level: row.level ?? "Bronze",
            rating: Number(row.rating ?? 1200),
            streakCurrent: Number(row.streakCurrent ?? 0),
            streakLongest: Number(row.streakLongest ?? 0),
            createdAt: toDate(row.createdAt) ?? new Date(),
            updatedAt: toDate(row.updatedAt) ?? new Date(),
          },
        },
        { upsert: true, returnDocument: "after", timestamps: false }
      );
      platformUserIdMap.set(row.id, doc._id);
      ok++;
    } catch (e) {
      fail++;
      console.error(`[migrate] PlatformUser ${row.username} failed:`, e.message);
    }
  }
  record("PlatformUser", ok, fail);

  // 2. LeetCodeUser
  const lcUsers = readTable("LeetCodeUser");
  const lcUserIdMap = new Map();
  ok = 0; fail = 0;
  for (const row of lcUsers) {
    try {
      const doc = await LeetCodeUser.findOneAndUpdate(
        { username: row.username },
        {
          $setOnInsert: {
            legacyId: row.id,
            username: row.username,
            realName: row.realName ?? null,
            avatar: row.avatar ?? null,
            country: row.country ?? null,
            ranking: row.ranking ?? null,
            reputation: row.reputation ?? null,
            lastSyncedAt: toDate(row.lastSyncedAt),
            syncStatus: row.syncStatus ?? "pending",
            syncError: row.syncError ?? null,
            createdAt: toDate(row.createdAt) ?? new Date(),
            updatedAt: toDate(row.updatedAt) ?? new Date(),
          },
        },
        { upsert: true, returnDocument: "after", timestamps: false }
      );
      lcUserIdMap.set(row.id, doc._id);
      ok++;
    } catch (e) {
      fail++;
      console.error(`[migrate] LeetCodeUser ${row.username} failed:`, e.message);
    }
  }
  record("LeetCodeUser", ok, fail);

  // 3. LeetCodeConnection
  const conns = readTable("LeetCodeConnection");
  ok = 0; fail = 0;
  for (const row of conns) {
    try {
      const platformUserId = platformUserIdMap.get(row.platformUserId);
      if (!platformUserId) {
        fail++;
        console.warn(`[migrate] LeetCodeConnection skipped (missing platformUser ${row.platformUserId})`);
        continue;
      }
      const leetcodeUserId = row.leetcodeUserId ? (lcUserIdMap.get(row.leetcodeUserId) ?? null) : null;
      await LeetCodeConnection.findOneAndUpdate(
        { platformUserId },
        {
          $setOnInsert: {
            legacyId: row.id,
            platformUserId,
            leetcodeUserId,
            username: row.username,
            verified: Boolean(row.verified),
            verificationToken: row.verificationToken ?? null,
            verificationMethod: row.verificationMethod ?? null,
            connectedAt: toDate(row.connectedAt) ?? new Date(),
            verifiedAt: toDate(row.verifiedAt),
            lastSyncedAt: toDate(row.lastSyncedAt),
          },
        },
        { upsert: true, returnDocument: "after", timestamps: false }
      );
      ok++;
    } catch (e) {
      fail++;
      console.error(`[migrate] LeetCodeConnection ${row.username} failed:`, e.message);
    }
  }
  record("LeetCodeConnection", ok, fail);

  // 4. UserStatistics
  const statRows = readTable("UserStatistics");
  ok = 0; fail = 0;
  for (const row of statRows) {
    try {
      const userId = lcUserIdMap.get(row.userId);
      if (!userId) { fail++; continue; }
      await UserStatistics.findOneAndUpdate(
        { userId },
        {
          $setOnInsert: {
            legacyId: row.id,
            userId,
            totalSolved: Number(row.totalSolved ?? 0),
            easySolved: Number(row.easySolved ?? 0),
            mediumSolved: Number(row.mediumSolved ?? 0),
            hardSolved: Number(row.hardSolved ?? 0),
            totalEasy: Number(row.totalEasy ?? 0),
            totalMedium: Number(row.totalMedium ?? 0),
            totalHard: Number(row.totalHard ?? 0),
            totalSubmissions: Number(row.totalSubmissions ?? 0),
            acceptedSubmissions: Number(row.acceptedSubmissions ?? 0),
            acceptanceRate: row.acceptanceRate ?? null,
            contestRating: row.contestRating ?? null,
            contestsAttended: row.contestsAttended ?? null,
            globalRanking: row.globalRanking ?? null,
            topPercentage: row.topPercentage ?? null,
          },
        },
        { upsert: true, returnDocument: "after", timestamps: false }
      );
      ok++;
    } catch (e) {
      fail++;
      console.error(`[migrate] UserStatistics failed:`, e.message);
    }
  }
  record("UserStatistics", ok, fail);

  // 5. UserActivity
  const actRows = readTable("UserActivity");
  ok = 0; fail = 0;
  for (const row of actRows) {
    try {
      const userId = lcUserIdMap.get(row.userId);
      if (!userId) { fail++; continue; }
      await UserActivity.findOneAndUpdate(
        { userId, activityDate: row.activityDate },
        {
          $setOnInsert: {
            legacyId: row.id,
            userId,
            activityDate: row.activityDate,
            submissionCount: Number(row.submissionCount ?? 0),
          },
        },
        { upsert: true, returnDocument: "after", timestamps: false }
      );
      ok++;
    } catch (e) {
      fail++;
    }
  }
  record("UserActivity", ok, fail);

  // 6. UserBadge
  const badgeRows = readTable("UserBadge");
  ok = 0; fail = 0;
  for (const row of badgeRows) {
    try {
      const userId = lcUserIdMap.get(row.userId);
      if (!userId) { fail++; continue; }
      await UserBadge.findOneAndUpdate(
        { userId, externalId: row.externalId },
        {
          $setOnInsert: {
            legacyId: row.id,
            userId,
            externalId: row.externalId,
            name: row.name,
            displayName: row.displayName ?? null,
            icon: row.icon ?? null,
            description: row.description ?? null,
            category: row.category ?? null,
            earnedAt: toDate(row.earnedAt),
          },
        },
        { upsert: true, returnDocument: "after", timestamps: false }
      );
      ok++;
    } catch (e) {
      fail++;
    }
  }
  record("UserBadge", ok, fail);

  // 7. SyncLog
  const logRows = readTable("SyncLog");
  ok = 0; fail = 0;
  for (const row of logRows) {
    try {
      const existing = await SyncLog.findOne({ legacyId: row.id }).lean();
      if (existing) { ok++; continue; }
      await SyncLog.create({
        legacyId: row.id,
        userId: row.userId ? (lcUserIdMap.get(row.userId) ?? null) : null,
        username: row.username ?? null,
        status: row.status === "ok" ? "ok" : "error",
        message: row.message ?? null,
        durationMs: row.durationMs ?? null,
        createdAt: toDate(row.createdAt) ?? new Date(),
      });
      ok++;
    } catch {
      fail++;
    }
  }
  record("SyncLog", ok, fail);

  console.log("\n[migrate] Summary:");
  console.table(stats);
  console.log("[migrate] Done. Original SQLite database was left untouched.");

  await disconnectDatabase();
}

run().catch((err) => {
  console.error("[migrate] fatal error:", err);
  process.exit(1);
});
