import cron from "node-cron";
import { config } from "../config/env.js";
import { LeetCodeConnection, LeetCodeUser, RoomMember } from "../models/index.js";
import { syncUser } from "../services/sync.js";
import { finalizeExpiredCompetitions } from "../services/competitionService.js";

const STALE_NON_ROOM_MS = 6 * 60 * 60 * 1000;
const ERROR_BACKOFF_MS = 12 * 60 * 60 * 1000;

let syncTask = null;
let competitionTask = null;
let syncRunning = false;
let competitionRunning = false;

export async function runSyncTick() {
  if (syncRunning) {
    console.warn("[scheduler] previous sync tick still running, skipping");
    return { skipped: true };
  }
  syncRunning = true;
  try {
    const [users, memberUserIds] = await Promise.all([
      LeetCodeUser.find().select("_id username lastSyncedAt syncStatus").lean(),
      RoomMember.distinct("userId"),
    ]);
    if (!users.length) return { total: 0, queued: 0 };

    const activeConns = memberUserIds.length
      ? await LeetCodeConnection.find({ platformUserId: { $in: memberUserIds } })
          .select("leetcodeUserId")
          .lean()
      : [];
    const activeLcIds = new Set(
      activeConns.map((c) => c.leetcodeUserId?.toString()).filter(Boolean)
    );

    const now = Date.now();
    const due = [];
    for (const u of users) {
      const lastMs = u.lastSyncedAt ? new Date(u.lastSyncedAt).getTime() : 0;
      const age = now - lastMs;
      if (!lastMs) {
        due.push(u);
      } else if (u.syncStatus === "error" && age < ERROR_BACKOFF_MS) {
        continue;
      } else if (activeLcIds.has(u._id.toString()) || age >= STALE_NON_ROOM_MS) {
        due.push(u);
      }
    }

    if (!due.length) return { total: users.length, queued: 0 };
    console.log(`[scheduler] running sync for ${due.length}/${users.length} profile(s)`);
    await Promise.allSettled(due.map((u) => syncUser({ userId: u._id.toString() })));
    return { total: users.length, queued: due.length };
  } finally {
    syncRunning = false;
  }
}

export function startScheduler() {
  if (syncTask) return;
  if (!cron.validate(config.syncCron)) {
    console.warn(`[scheduler] invalid SYNC_CRON "${config.syncCron}", falling back to hourly`);
  }
  const expression = cron.validate(config.syncCron) ? config.syncCron : "0 * * * *";

  syncTask = cron.schedule(expression, async () => {
    try {
      await runSyncTick();
    } catch (err) {
      console.error("[scheduler] sync tick failed:", err.message);
    }
  });

  console.log(`[scheduler] node-cron sync scheduled (${expression})`);

  if (!competitionTask) {
    competitionTask = cron.schedule("*/15 * * * *", async () => {
      if (competitionRunning) {
        console.warn("[scheduler] previous competition finalization still running, skipping");
        return;
      }
      competitionRunning = true;
      try {
        await finalizeExpiredCompetitions();
      } catch (err) {
        console.error("[scheduler] competition finalization failed:", err.message);
      } finally {
        competitionRunning = false;
      }
    });
  }
}

export function stopScheduler() {
  if (syncTask) {
    syncTask.stop();
    syncTask = null;
  }
  if (competitionTask) {
    competitionTask.stop();
    competitionTask = null;
  }
}
