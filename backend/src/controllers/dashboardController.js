import { config } from "../config/env.js";
import { isDatabaseReady } from "../config/database.js";
import { SyncLog } from "../models/index.js";
import { clearDashboardCache, getDashboard } from "../services/dashboard.js";

export async function health(_req, res) {
  const dbReady = isDatabaseReady();
  let lastSyncAt = null;
  let lastSyncStatus = null;

  if (dbReady) {
    try {
      const latest = await SyncLog.findOne()
        .sort({ createdAt: -1 })
        .select("createdAt status")
        .lean();
      if (latest) {
        lastSyncAt = latest.createdAt ? new Date(latest.createdAt).toISOString() : null;
        lastSyncStatus = latest.status ?? null;
      }
    } catch {
      // Keep health check responsive even if sync log lookup fails
    }
  }

  res.json({
    ok: true,
    database: dbReady ? "connected" : "disconnected",
    defaultUser: config.username || null,
    lastSyncAt,
    lastSyncStatus,
    timestamp: new Date().toISOString(),
  });
}

export async function dashboard(req, res, next) {
  try {
    const username = req.params.username || config.username;
    if (!username) {
      return res.status(400).json({ error: "username required (path or LEETCODE_USERNAME env)" });
    }
    const data = await getDashboard(username);
    if (!data.profile) {
      return res.status(404).json({ error: `user not found: ${username}`, data });
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export function clearCache(_req, res) {
  clearDashboardCache();
  res.json({ ok: true });
}
