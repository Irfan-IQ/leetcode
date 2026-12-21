import { z } from "zod";
import { prisma } from "../db";
import { fetchProfile } from "./profile";
import { syncUser } from "./sync";

export const usernameSchema = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .regex(/^[A-Za-z0-9_-]+$/u, "username may only contain letters, digits, hyphens and underscores");

export class DuplicateUserError extends Error {}
export class UserNotFoundOnLeetCodeError extends Error {}

export async function addUser(usernameInput: string) {
  const username = usernameSchema.parse(usernameInput);

  const existing = await prisma.leetCodeUser.findUnique({ where: { username } });
  if (existing) throw new DuplicateUserError(`User "${username}" is already in the directory`);

  const profile = await fetchProfile(username);
  if (!profile) throw new UserNotFoundOnLeetCodeError(`LeetCode user "${username}" not found`);

  const created = await prisma.leetCodeUser.create({
    data: {
      username: profile.username,
      realName: profile.realName,
      avatar: profile.avatar,
      country: profile.country,
      ranking: profile.ranking,
      reputation: profile.reputation,
      syncStatus: "pending",
    },
  });

  // Fire-and-forget full sync so the response returns quickly; errors land in SyncLog.
  syncUser({ userId: created.id }).catch(() => {});
  return created;
}
