import { Router } from "express";
import { prisma } from "../db";
import { getDeveloperProfile, getDeveloperProfileByUsername } from "../services/developerProfile";

export const developersRouter = Router();

developersRouter.get("/", async (req, res, next) => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q : "";
    const where = q
      ? {
          profileVisible: true,
          OR: [{ username: { contains: q } }, { displayName: { contains: q } }],
        }
      : { profileVisible: true };
    const users = await prisma.platformUser.findMany({
      where,
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        xp: true,
        level: true,
        rating: true,
        leetcodeConnection: { select: { username: true, verified: true } },
      },
      orderBy: { xp: "desc" },
      take: 50,
    });
    res.json({ developers: users });
  } catch (err) {
    next(err);
  }
});

developersRouter.get("/by-username/:username", async (req, res, next) => {
  try {
    const profile = await getDeveloperProfileByUsername(req.params.username);
    if (!profile) return res.status(404).json({ error: "developer not found" });
    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

developersRouter.get("/:id", async (req, res, next) => {
  try {
    const profile = await getDeveloperProfile(req.params.id);
    if (!profile) return res.status(404).json({ error: "developer not found" });
    res.json({ profile });
  } catch (err) {
    next(err);
  }
});
