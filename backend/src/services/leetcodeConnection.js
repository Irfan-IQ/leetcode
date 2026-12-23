import { LeetCodeConnection, LeetCodeUser } from "../models/index.js";
import { fetchProfile } from "./profile.js";
import { newVerificationToken } from "../utils/crypto.js";
import { syncUser } from "./sync.js";
import { gql } from "./graphql/client.js";
import { MATCHED_USER_QUERY } from "./graphql/queries/matchedUser.js";

export function serializeConnection(c) {
  if (!c) return null;
  return {
    id: c._id.toString(),
    platformUserId: c.platformUserId.toString(),
    leetcodeUserId: c.leetcodeUserId ? c.leetcodeUserId.toString() : null,
    username: c.username,
    verified: Boolean(c.verified),
    verificationToken: c.verificationToken ?? null,
    verificationMethod: c.verificationMethod ?? null,
    connectedAt: c.connectedAt ? new Date(c.connectedAt).toISOString() : new Date().toISOString(),
    verifiedAt: c.verifiedAt ? new Date(c.verifiedAt).toISOString() : null,
    lastSyncedAt: c.lastSyncedAt ? new Date(c.lastSyncedAt).toISOString() : null,
  };
}

export async function previewLeetCode(username) {
  return fetchProfile(username);
}

export async function connectLeetCode(platformUserId, username) {
  const profile = await fetchProfile(username);
  if (!profile) throw new Error("LeetCode profile not found");

  const existing = await LeetCodeConnection.findOne({
    username: profile.username,
    platformUserId: { $ne: platformUserId },
  });
  if (existing && existing.verified) {
    throw new Error("That LeetCode profile is already claimed by another user");
  }

  const directoryUser = await LeetCodeUser.findOneAndUpdate(
    { username: profile.username },
    { $setOnInsert: { username: profile.username, syncStatus: "pending" } },
    { upsert: true, new: true }
  );

  const connection = await LeetCodeConnection.findOneAndUpdate(
    { platformUserId },
    {
      $set: {
        username: profile.username,
        leetcodeUserId: directoryUser._id,
        verified: false,
        verifiedAt: null,
        verificationToken: null,
      },
      $setOnInsert: {
        connectedAt: new Date(),
      },
    },
    { upsert: true, new: true }
  );

  syncUser({ userId: directoryUser._id.toString() }).catch(() => {});

  return { connection: serializeConnection(connection), profile };
}

export async function issueVerificationToken(platformUserId) {
  const conn = await LeetCodeConnection.findOne({ platformUserId });
  if (!conn) throw new Error("No LeetCode connection to verify");
  const token = newVerificationToken();
  conn.verificationToken = token;
  conn.verificationMethod = "bio";
  conn.verified = false;
  await conn.save();
  return token;
}

export async function verifyLeetCodeOwnership(platformUserId) {
  const conn = await LeetCodeConnection.findOne({ platformUserId });
  if (!conn) throw new Error("No LeetCode connection to verify");
  if (!conn.verificationToken) throw new Error("No verification token has been issued");

  const claimedByOther = await LeetCodeConnection.exists({
    username: conn.username,
    platformUserId: { $ne: platformUserId },
    verified: true,
  });
  if (claimedByOther) {
    throw new Error("That LeetCode profile is already claimed by another user");
  }

  const data = await gql(MATCHED_USER_QUERY, { username: conn.username });
  const about = data.matchedUser?.profile?.aboutMe ?? "";
  if (!about.includes(conn.verificationToken)) {
    return { verified: false, reason: "verification token not found in LeetCode About Me" };
  }

  conn.verified = true;
  conn.verifiedAt = new Date();
  conn.verificationToken = null;
  await conn.save();
  return { verified: true };
}

export async function disconnectLeetCode(platformUserId) {
  await LeetCodeConnection.deleteMany({ platformUserId });
}
