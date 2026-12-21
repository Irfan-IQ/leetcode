import { prisma } from "../db";
import { config } from "../config";
import { syncUser } from "./sync";

let timer: NodeJS.Timeout | null = null;

export function startScheduler() {
  if (timer) return;
  const minutes = config.syncIntervalMinutes;
  if (minutes <= 0) return;
  const intervalMs = minutes * 60_000;

  const tick = async () => {
    try {
      const users = await prisma.leetCodeUser.findMany({ select: { id: true, username: true } });
      // Each sync goes through the concurrency limiter in sync.ts
      await Promise.allSettled(users.map((u) => syncUser({ userId: u.id })));
    } catch {
      /* swallowed — failures are logged in SyncLog */
    }
  };

  timer = setInterval(tick, intervalMs);
  // Non-blocking: let Node exit if nothing else holds the loop.
  timer.unref?.();
  // eslint-disable-next-line no-console
  console.log(`[scheduler] periodic sync every ${minutes} minute(s)`);
}

export function stopScheduler() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}
