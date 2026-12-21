import { config } from "../config/env.js";
import { isDatabaseReady } from "../config/database.js";
import { clearDashboardCache, getDashboard } from "../services/dashboard.js";

export function health(_req, res) {
  res.json({
    ok: true,
    database: isDatabaseReady() ? "connected" : "disconnected",
    defaultUser: config.username || null,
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
