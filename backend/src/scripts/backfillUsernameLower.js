import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { PlatformUser } from "../models/index.js";

async function main() {
  await connectDatabase();

  const users = await PlatformUser.find().select("_id username usernameLower").lean();
  const seen = new Map();
  const collisions = [];
  const ops = [];

  for (const u of users) {
    const lower = u.username.trim().toLowerCase();
    if (seen.has(lower)) {
      collisions.push({ lower, existing: seen.get(lower), duplicate: u.username });
      continue;
    }
    seen.set(lower, u.username);
    if (u.usernameLower !== lower) {
      ops.push({
        updateOne: {
          filter: { _id: u._id },
          update: { $set: { usernameLower: lower } },
        },
      });
    }
  }

  if (collisions.length > 0) {
    console.error("[backfill] Found case-insensitive username collisions:", collisions);
    console.error("[backfill] Resolve collisions manually before enforcing unique usernameLower.");
    process.exitCode = 1;
    await disconnectDatabase();
    return;
  }

  if (ops.length > 0) {
    const res = await PlatformUser.bulkWrite(ops, { ordered: false });
    console.log(`[backfill] Updated ${res.modifiedCount} user(s) with usernameLower.`);
  } else {
    console.log("[backfill] All users already have usernameLower populated.");
  }

  await disconnectDatabase();
}

main().catch(async (err) => {
  console.error("[backfill] Failed:", err.message);
  await disconnectDatabase();
  process.exit(1);
});
