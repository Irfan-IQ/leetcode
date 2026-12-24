import { PlatformUser, LeetCodeConnection } from "../models/index.js";
import { getDeveloperProfile, getDeveloperProfileByUsername } from "../services/developerProfile.js";
import { buildPaginationMeta, parsePagination } from "../utils/pagination.js";

export async function list(req, res, next) {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 64) : "";
    const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 20, maxLimit: 50 });
    const filter = q
      ? {
          profileVisible: true,
          $or: [
            { username: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
            { displayName: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
          ],
        }
      : { profileVisible: true };

    const [users, total] = await Promise.all([
      PlatformUser.find(filter).sort({ xp: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
      PlatformUser.countDocuments(filter),
    ]);
    const userIds = users.map((u) => u._id);
    const conns = await LeetCodeConnection.find({ platformUserId: { $in: userIds } })
      .select("platformUserId username verified")
      .lean();
    const connByUserId = new Map(conns.map((c) => [c.platformUserId.toString(), c]));

    const developers = users.map((u) => {
      const c = connByUserId.get(u._id.toString());
      return {
        id: u._id.toString(),
        username: u.username,
        displayName: u.displayName,
        avatarUrl: u.avatarUrl ?? null,
        xp: u.xp ?? 0,
        level: u.level ?? "Bronze",
        rating: u.rating ?? 1200,
        leetcodeConnection: c ? { username: c.username, verified: Boolean(c.verified) } : null,
      };
    });

    res.json({ developers, pagination: buildPaginationMeta({ page, limit, total }) });
  } catch (err) {
    next(err);
  }
}

export async function getByUsername(req, res, next) {
  try {
    const profile = await getDeveloperProfileByUsername(req.params.username);
    if (!profile) return res.status(404).json({ error: "developer not found" });
    res.json({ profile });
  } catch (err) {
    next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const profile = await getDeveloperProfile(req.params.id);
    if (!profile) return res.status(404).json({ error: "developer not found" });
    res.json({ profile });
  } catch (err) {
    next(err);
  }
}
