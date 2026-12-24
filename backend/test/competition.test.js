import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const compSrc = fs.readFileSync(
  path.join(__dirname, "../src/services/competitionService.js"),
  "utf8"
);

function stubModule(code) {
  return "data:text/javascript;base64," + Buffer.from(code).toString("base64");
}

async function loadCompetitionService(state) {
  globalThis.__compTestState = state;
  const mockModels = `
    const getS = () => globalThis.__compTestState;
    const q = (val) => ({ lean: async () => val, sort() { return this; }, select() { return this; } });
    export const Competition = {
      findOneAndUpdate: async () => ({}),
      find: () => getS().expired ?? [],
    };
    export const CompetitionResult = {
      findOneAndUpdate: async ({ competitionId, userId }, { $setOnInsert }) => {
        const s = getS();
        const key = competitionId + ":" + userId;
        const existed = s.results.has(key);
        if (!existed) s.results.set(key, $setOnInsert);
        return { value: s.results.get(key), lastErrorObject: { updatedExisting: existed } };
      },
      find: () => q([]),
    };
    export const LeetCodeConnection = { find: () => q(getS().conns ?? []) };
    export const LeetCodeSubmission = { aggregate: async (p) => (getS().onAggregate ? getS().onAggregate(p) : []) };
    export const LeetCodeUser = { find: () => q(getS().lcUsers ?? []) };
    export const PlatformUser = { find: () => q(getS().users ?? []) };
    export const Room = { find: () => q(getS().rooms ?? []) };
    export const RoomMember = {
      find: () => q(getS().members ?? []),
      updateOne: async ({ userId }, { $inc }) => {
        const s = getS();
        s.wins[userId] = (s.wins[userId] ?? 0) + ($inc.dailyWins ?? $inc.weeklyWins ?? 0);
      },
    };
  `;
  const mockSockets = `export function emitRoomUpdate() {}`;
  const patched = compSrc
    .replace("../models/index.js", stubModule(mockModels))
    .replace("../sockets/index.js", stubModule(mockSockets));
  return import(stubModule(patched));
}

test("computeRoomLeaderboard breaks ties by Hard > Medium > earlier timestamp and allows joint rank", async () => {
  const svc = await loadCompetitionService({
    onAggregate: () => [
      { _id: "lc1", solvedCount: 2, easyCount: 1, mediumCount: 1, hardCount: 0, lastSolveAt: new Date("2026-12-23T09:00:00Z") },
      { _id: "lc2", solvedCount: 2, easyCount: 0, mediumCount: 1, hardCount: 1, lastSolveAt: new Date("2026-12-23T11:00:00Z") },
      { _id: "lc3", solvedCount: 2, easyCount: 0, mediumCount: 1, hardCount: 1, lastSolveAt: new Date("2026-12-23T11:00:00Z") },
    ],
  });

  const members = ["u1", "u2", "u3"].map((userId) => ({
    userId,
    role: "member",
    joinedAt: new Date("2026-12-01T00:00:00Z"),
    dailyWins: 0,
    weeklyWins: 0,
  }));
  const usersById = new Map([
    ["u1", { username: "a", displayName: "A" }],
    ["u2", { username: "b", displayName: "B" }],
    ["u3", { username: "c", displayName: "C" }],
  ]);
  const connsByUserId = new Map([
    ["u1", { leetcodeUserId: "lc1", username: "a", verified: true, submissionDataStatus: "verified", lastSubmissionSyncAt: new Date() }],
    ["u2", { leetcodeUserId: "lc2", username: "b", verified: true, submissionDataStatus: "verified", lastSubmissionSyncAt: new Date() }],
    ["u3", { leetcodeUserId: "lc3", username: "c", verified: true, submissionDataStatus: "verified", lastSubmissionSyncAt: new Date() }],
  ]);
  const lcUsersById = new Map([
    ["lc1", { _id: "lc1", lastSyncedAt: new Date() }],
    ["lc2", { _id: "lc2", lastSyncedAt: new Date() }],
    ["lc3", { _id: "lc3", lastSyncedAt: new Date() }],
  ]);

  const board = await svc.computeRoomLeaderboard(
    { timezone: "UTC", allowHistoricalScoring: false },
    members,
    usersById,
    connsByUserId,
    lcUsersById,
    {
      type: "daily",
      window: {
        periodKey: "2026-12-23",
        startsAt: new Date("2026-12-23T00:00:00Z"),
        endsAt: new Date("2026-12-24T00:00:00Z"),
      },
    }
  );

  assert.equal(board.entries[0].rank, 1);
  assert.equal(board.entries[1].rank, 1);
  assert.equal(board.entries[2].rank, 3);
  assert.equal(board.entries[2].userId, "u1");
});

test("finalizeExpiredCompetitions is idempotent and excludes late joiners", async () => {
  const state = {
    results: new Map(),
    wins: { u1: 0, u2: 0 },
    rooms: [{ _id: "r1", competitionType: "daily", timezone: "UTC", allowHistoricalScoring: true }],
    members: [
      { userId: "u1", role: "member", joinedAt: new Date("2026-12-20T00:00:00Z"), dailyWins: 0, weeklyWins: 0 },
      { userId: "u2", role: "member", joinedAt: new Date("2026-12-22T02:00:00Z"), dailyWins: 0, weeklyWins: 0 },
    ],
    users: [
      { _id: "u1", username: "a", displayName: "A" },
      { _id: "u2", username: "b", displayName: "B" },
    ],
    conns: [
      { platformUserId: "u1", leetcodeUserId: "lc1", username: "lc_a", verified: true, submissionDataStatus: "verified", lastSubmissionSyncAt: new Date() },
      { platformUserId: "u2", leetcodeUserId: "lc2", username: "lc_b", verified: true, submissionDataStatus: "verified", lastSubmissionSyncAt: new Date() },
    ],
    lcUsers: [
      { _id: "lc1", lastSyncedAt: new Date() },
      { _id: "lc2", lastSyncedAt: new Date() },
    ],
    expired: [
      {
        _id: "c1",
        type: "daily",
        periodKey: "2026-12-21",
        startsAt: new Date("2026-12-21T00:00:00Z"),
        endsAt: new Date("2026-12-22T00:00:00Z"),
        status: "active",
        async save() {},
      },
    ],
    onAggregate: () => [
      { _id: "lc1", solvedCount: 1, easyCount: 1, mediumCount: 0, hardCount: 0, lastSolveAt: new Date("2026-12-21T10:00:00Z") },
    ],
  };

  const svc = await loadCompetitionService(state);
  await svc.finalizeExpiredCompetitions();
  await svc.finalizeExpiredCompetitions();

  assert.equal(state.results.has("c1:u1"), true);
  assert.equal(state.results.has("c1:u2"), false);
  assert.equal(state.wins.u1, 1);
  assert.equal(state.wins.u2, 0);
});

test("getDailyWindow and getWeeklyWindow compute UTC and IST boundaries", async () => {
  const svc = await loadCompetitionService({});
  const dailyUtc = svc.getDailyWindow(new Date("2026-12-23T12:00:00Z"), "UTC");
  assert.equal(dailyUtc.periodKey, "2026-12-23");
  assert.equal(dailyUtc.startsAt.toISOString(), "2026-12-23T00:00:00.000Z");
  assert.equal(dailyUtc.endsAt.toISOString(), "2026-12-24T00:00:00.000Z");

  const dailyIst = svc.getDailyWindow(new Date("2026-12-23T19:00:00Z"), "Asia/Kolkata");
  assert.equal(dailyIst.periodKey, "2026-12-24");
  assert.equal(dailyIst.startsAt.toISOString(), "2026-12-23T18:30:00.000Z");
  assert.equal(dailyIst.endsAt.toISOString(), "2026-12-24T18:30:00.000Z");

  const weeklyUtc = svc.getWeeklyWindow(new Date("2026-12-23T12:00:00Z"), "UTC");
  assert.equal(weeklyUtc.startsAt.toISOString(), "2026-12-21T00:00:00.000Z");
  assert.equal(weeklyUtc.endsAt.toISOString(), "2026-12-28T00:00:00.000Z");
});

test("getDailyWindow handles DST spring-forward and fall-back transitions accurately", async () => {
  const svc = await loadCompetitionService({});

  // America/New_York spring forward on 2026-03-08 (23-hour day: 05:00Z -> 04:00Z)
  const nySpring = svc.getDailyWindow(new Date("2026-03-08T15:00:00Z"), "America/New_York");
  assert.equal(nySpring.startsAt.toISOString(), "2026-03-08T05:00:00.000Z");
  assert.equal(nySpring.endsAt.toISOString(), "2026-03-09T04:00:00.000Z");

  // America/New_York fall back on 2026-11-01 (25-hour day: 04:00Z -> 05:00Z)
  const nyFall = svc.getDailyWindow(new Date("2026-11-01T15:00:00Z"), "America/New_York");
  assert.equal(nyFall.startsAt.toISOString(), "2026-11-01T04:00:00.000Z");
  assert.equal(nyFall.endsAt.toISOString(), "2026-11-02T05:00:00.000Z");

  // Europe/London spring forward on 2026-03-29 (00:00Z -> 23:00Z, 23h)
  const lonSpring = svc.getDailyWindow(new Date("2026-03-29T12:00:00Z"), "Europe/London");
  assert.equal(lonSpring.startsAt.toISOString(), "2026-03-29T00:00:00.000Z");
  assert.equal(lonSpring.endsAt.toISOString(), "2026-03-29T23:00:00.000Z");

  // Europe/London fall back on 2026-10-25 (23:00Z prev day -> 00:00Z next day, 25h)
  const lonFall = svc.getDailyWindow(new Date("2026-10-25T12:00:00Z"), "Europe/London");
  assert.equal(lonFall.startsAt.toISOString(), "2026-10-24T23:00:00.000Z");
  assert.equal(lonFall.endsAt.toISOString(), "2026-10-26T00:00:00.000Z");

  // Australia/Sydney fall back on 2026-04-05 (00:00 AEDT UTC+11 = 04T13:00Z -> 06 00:00 AEST UTC+10 = 05T14:00Z)
  const sydFall = svc.getDailyWindow(new Date("2026-04-05T05:00:00Z"), "Australia/Sydney");
  assert.equal(sydFall.startsAt.toISOString(), "2026-04-04T13:00:00.000Z");
  assert.equal(sydFall.endsAt.toISOString(), "2026-04-05T14:00:00.000Z");

  // Australia/Sydney spring forward on 2026-10-04 (00:00 AEST UTC+10 = 03T14:00Z -> 05 00:00 AEDT UTC+11 = 04T13:00Z)
  const sydSpring = svc.getDailyWindow(new Date("2026-10-04T05:00:00Z"), "Australia/Sydney");
  assert.equal(sydSpring.startsAt.toISOString(), "2026-10-03T14:00:00.000Z");
  assert.equal(sydSpring.endsAt.toISOString(), "2026-10-04T13:00:00.000Z");
});
