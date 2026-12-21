import cron from "node-cron";
import { config } from "../config/env.js";
import { LeetCodeUser } from "../models/index.js";
import { syncUser } from "../services/sync.js";
import { finalizeExpiredCompetitions } from "../services/competitionService.js";

let syncTask = null;
let competitionTask = null;

export function startScheduler() {
  if (syncTask) return;
  if (!cron.validate(config.syncCron)) {
    console.warn(`[scheduler] invalid SYNC_CRON "${config.syncCron}", falling back to hourly`);
  }
  const expression = cron.validate(config.syncCron) ? config.syncCron : "0 * * * *";

  syncTask = cron.schedule(expression, async () => {
    try {
      const users = await LeetCodeUser.find().select("_id username").lean();
      if (!users.length) return;
      console.log(`[scheduler] running sync for ${users.length} profile(s)`);
      await Promise.allSettled(users.map((u) => syncUser({ userId: u._id.toString() })));
    } catch (err) {
      console.error("[scheduler] sync tick failed:", err.message);
    }
  });

  console.log(`[scheduler] node-cron sync scheduled (${expression})`);

  if (!competitionTask) {
    competitionTask = cron.schedule("*/15 * * * *", async () => {
      try {
        await finalizeExpiredCompetitions();
      } catch (err) {
        console.error("[scheduler] competition finalization failed:", err.message);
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
