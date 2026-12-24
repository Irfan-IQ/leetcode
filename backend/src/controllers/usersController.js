import mongoose from "mongoose";
import {
  LeetCodeConnection,
  LeetCodeSubmission,
  LeetCodeUser,
  PlatformUser,
  SyncLog,
  UserStatistics,
  UserActivity,
  UserBadge,
} from "../models/index.js";
import {
  addUser,
  DuplicateUserError,
  listUsers,
  serializeDirectoryUser,
  UserNotFoundOnLeetCodeError,
} from "../services/userDirectory.js";
import { syncUser } from "../services/sync.js";
import { assembleDashboard } from "../services/userDashboard.js";
import { buildPaginationMeta, parsePagination } from "../utils/pagination.js";

function validObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

export async function create(req, res, next) {
  try {
    const username = req.body?.username;
    if (typeof username !== "string") {
      return res.status(400).json({ error: "username string required" });
    }
    const user = await addUser(username);
    res.status(201).json({ user });
  } catch (err) {
    if (err instanceof DuplicateUserError) return res.status(409).json({ error: err.message });
    if (err instanceof UserNotFoundOnLeetCodeError) return res.status(404).json({ error: err.message });
    next(err);
  }
}

export async function list(req, res, next) {
  try {
    const q = typeof req.query.q === "string" ? req.query.q : undefined;
    const rawSort = typeof req.query.sort === "string" ? req.query.sort : "solved";
    const sort = ["solved", "ranking", "recent"].includes(rawSort) ? rawSort : "solved";
    const { page, limit } = parsePagination(req.query, { defaultLimit: 50, maxLimit: 50 });
    const { users, total } = await listUsers({ q, sort, page, limit });
    res.json({ users, pagination: buildPaginationMeta({ page, limit, total }) });
  } catch (err) {
    next(err);
  }
}

export async function getById(req, res, next) {
  try {
    if (!validObjectId(req.params.id)) return res.status(404).json({ error: "user not found" });
    const u = await LeetCodeUser.findById(req.params.id).lean();
    if (!u) return res.status(404).json({ error: "user not found" });
    const stats = await UserStatistics.findOne({ userId: u._id }).lean();
    res.json({ user: serializeDirectoryUser(u, stats) });
  } catch (err) {
    next(err);
  }
}

export async function getStatistics(req, res, next) {
  try {
    if (!validObjectId(req.params.id)) return res.status(404).json({ error: "statistics not found" });
    const stats = await UserStatistics.findOne({ userId: req.params.id }).lean();
    if (!stats) return res.status(404).json({ error: "statistics not found" });
    res.json({
      statistics: {
        id: stats._id.toString(),
        userId: stats.userId.toString(),
        totalSolved: stats.totalSolved,
        easySolved: stats.easySolved,
        mediumSolved: stats.mediumSolved,
        hardSolved: stats.hardSolved,
        totalEasy: stats.totalEasy,
        totalMedium: stats.totalMedium,
        totalHard: stats.totalHard,
        totalSubmissions: stats.totalSubmissions,
        acceptedSubmissions: stats.acceptedSubmissions,
        acceptanceRate: stats.acceptanceRate ?? null,
        contestRating: stats.contestRating ?? null,
        contestsAttended: stats.contestsAttended ?? null,
        globalRanking: stats.globalRanking ?? null,
        topPercentage: stats.topPercentage ?? null,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getActivity(req, res, next) {
  try {
    if (!validObjectId(req.params.id)) return res.json({ activity: [] });
    const activity = await UserActivity.find({ userId: req.params.id })
      .sort({ activityDate: 1 })
      .lean();
    res.json({
      activity: activity.map((a) => ({
        date: a.activityDate,
        count: a.submissionCount,
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function getBadges(req, res, next) {
  try {
    if (!validObjectId(req.params.id)) return res.json({ badges: [] });
    const badges = await UserBadge.find({ userId: req.params.id }).lean();
    res.json({
      badges: badges.map((b) => ({
        id: b.externalId,
        name: b.name,
        displayName: b.displayName ?? null,
        icon: b.icon ?? null,
        description: b.description ?? null,
        category: b.category ?? null,
        earnedAt: b.earnedAt ? new Date(b.earnedAt).toISOString() : null,
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function getDashboard(req, res, next) {
  try {
    const data = await assembleDashboard(req.params.id);
    if (!data) return res.status(404).json({ error: "user not found" });
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function sync(req, res, next) {
  try {
    if (!validObjectId(req.params.id)) return res.status(404).json({ error: "user not found" });
    const exists = await LeetCodeUser.findById(req.params.id).select("_id").lean();
    if (!exists) return res.status(404).json({ error: "user not found" });
    const result = await syncUser({ userId: req.params.id });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function syncAll(_req, res, next) {
  try {
    const users = await LeetCodeUser.find().select("_id").lean();
    const results = await Promise.allSettled(
      users.map((u) => syncUser({ userId: u._id.toString() }))
    );
    const synced = results.filter((r) => r.status === "fulfilled" && r.value.ok).length;
    res.json({ total: results.length, synced, failed: results.length - synced });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    if (!validObjectId(req.params.id)) return res.status(404).json({ error: "user not found" });
    const exists = await LeetCodeUser.findById(req.params.id).select("_id").lean();
    if (!exists) return res.status(404).json({ error: "user not found" });

    const [caller, ownsConnection] = await Promise.all([
      PlatformUser.findById(req.userId).select("isAdmin").lean(),
      LeetCodeConnection.exists({ platformUserId: req.userId, leetcodeUserId: exists._id }),
    ]);
    if (!caller?.isAdmin && !ownsConnection) {
      return res.status(403).json({ error: "only the owner or an admin can remove this profile" });
    }

    await Promise.all([
      UserStatistics.deleteMany({ userId: exists._id }),
      UserActivity.deleteMany({ userId: exists._id }),
      UserBadge.deleteMany({ userId: exists._id }),
      LeetCodeSubmission.deleteMany({ leetcodeUserId: exists._id }),
      SyncLog.deleteMany({ userId: exists._id }),
      LeetCodeConnection.updateMany({ leetcodeUserId: exists._id }, { $unset: { leetcodeUserId: "" } }),
      LeetCodeUser.deleteOne({ _id: exists._id }),
    ]);

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}
