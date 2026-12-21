import { prisma } from "../db";
import type { LeetCodeUser, UserStatistics, UserBadge, UserActivity } from "@prisma/client";

export type UserWithRelations = LeetCodeUser & {
  statistics: UserStatistics | null;
  badges: UserBadge[];
  activity: UserActivity[];
};

export async function findByUsername(username: string) {
  return prisma.leetCodeUser.findUnique({ where: { username } });
}

export async function findById(id: string): Promise<UserWithRelations | null> {
  return prisma.leetCodeUser.findUnique({
    where: { id },
    include: { statistics: true, badges: true, activity: { orderBy: { activityDate: "asc" } } },
  });
}

export async function createUserShell(username: string) {
  return prisma.leetCodeUser.create({
    data: { username, syncStatus: "pending" },
  });
}

export async function deleteUser(id: string) {
  return prisma.leetCodeUser.delete({ where: { id } });
}

export type SortKey = "solved" | "ranking" | "recent";
export interface ListOptions {
  q?: string;
  sort?: SortKey;
}

export async function listUsers(opts: ListOptions = {}) {
  const where = opts.q
    ? {
        OR: [
          { username: { contains: opts.q } },
          { realName: { contains: opts.q } },
        ],
      }
    : undefined;

  const users = await prisma.leetCodeUser.findMany({
    where,
    include: { statistics: true },
  });

  const sort = opts.sort ?? "solved";
  users.sort((a, b) => {
    if (sort === "solved") {
      return (b.statistics?.totalSolved ?? -1) - (a.statistics?.totalSolved ?? -1);
    }
    if (sort === "ranking") {
      const ar = a.ranking ?? Number.MAX_SAFE_INTEGER;
      const br = b.ranking ?? Number.MAX_SAFE_INTEGER;
      return ar - br;
    }
    return (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0);
  });
  return users;
}
