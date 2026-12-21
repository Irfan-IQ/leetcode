import { prisma } from "../db";
import { fetchProfile } from "./profile";
import { newVerificationToken } from "../auth/crypto";
import { syncUser } from "./sync";
import { gql } from "../graphql/client";
import { MATCHED_USER_QUERY, MatchedUserRaw } from "../graphql/queries/matchedUser";

export async function previewLeetCode(username: string) {
  const profile = await fetchProfile(username);
  return profile;
}

export async function connectLeetCode(platformUserId: string, username: string) {
  const profile = await fetchProfile(username);
  if (!profile) throw new Error("LeetCode profile not found");

  const existing = await prisma.leetCodeConnection.findFirst({
    where: { username, NOT: { platformUserId } },
  });
  if (existing && existing.verified) {
    throw new Error("That LeetCode profile is already claimed by another user");
  }

  const directoryUser = await prisma.leetCodeUser.upsert({
    where: { username },
    update: {},
    create: { username },
  });

  const connection = await prisma.leetCodeConnection.upsert({
    where: { platformUserId },
    create: {
      platformUserId,
      leetcodeUserId: directoryUser.id,
      username,
      verified: false,
    },
    update: {
      username,
      leetcodeUserId: directoryUser.id,
      verified: false,
      verifiedAt: null,
      verificationToken: null,
    },
  });

  // Kick off sync so directory and stats are populated
  syncUser({ userId: directoryUser.id }).catch(() => {});

  return { connection, profile };
}

export async function issueVerificationToken(platformUserId: string) {
  const conn = await prisma.leetCodeConnection.findUnique({ where: { platformUserId } });
  if (!conn) throw new Error("No LeetCode connection to verify");
  const token = newVerificationToken();
  await prisma.leetCodeConnection.update({
    where: { platformUserId },
    data: { verificationToken: token, verificationMethod: "bio", verified: false },
  });
  return token;
}

export async function verifyLeetCodeOwnership(platformUserId: string) {
  const conn = await prisma.leetCodeConnection.findUnique({ where: { platformUserId } });
  if (!conn) throw new Error("No LeetCode connection to verify");
  if (!conn.verificationToken) throw new Error("No verification token has been issued");

  // Re-fetch the full matchedUser payload to read aboutMe.
  const data = await gql<MatchedUserRaw>(MATCHED_USER_QUERY, { username: conn.username });
  const about = data.matchedUser?.profile?.aboutMe ?? "";
  if (!about.includes(conn.verificationToken)) {
    return { verified: false, reason: "verification token not found in LeetCode About Me" };
  }
  await prisma.leetCodeConnection.update({
    where: { platformUserId },
    data: { verified: true, verifiedAt: new Date(), verificationToken: null },
  });
  return { verified: true };
}

export async function disconnectLeetCode(platformUserId: string) {
  await prisma.leetCodeConnection.deleteMany({ where: { platformUserId } });
}
