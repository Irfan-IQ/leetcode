import crypto from "crypto";
import mongoose from "mongoose";
import {
  Competition,
  LeetCodeConnection,
  LeetCodeUser,
  PlatformUser,
  Room,
  RoomInvitation,
  RoomMember,
} from "../models/index.js";
import { config } from "../config/env.js";
import { syncUser } from "./sync.js";
import {
  computeRoomLeaderboard,
  getDailyWindow,
  getRoomCompetitionHistory,
  getWeeklyWindow,
} from "./competitionService.js";

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) out += chars[bytes[i] % chars.length];
  return out;
}

export function generateInviteCode() {
  return crypto.randomBytes(12).toString("base64url");
}

export async function assertLateJoinAllowed(room) {
  if (room.allowLateJoin) return;
  const now = new Date();
  const active = await Competition.exists({
    roomId: room._id,
    status: "active",
    startsAt: { $lte: now },
    endsAt: { $gt: now },
  });
  if (active) {
    throw Object.assign(
      new Error("Late joins are disabled while a competition period is active"),
      { status: 403 }
    );
  }
}

export async function rotateRoomInviteCode(roomId) {
  let inviteCode = generateInviteCode();
  while (await Room.exists({ inviteCode })) {
    inviteCode = generateInviteCode();
  }
  return Room.findByIdAndUpdate(roomId, { $set: { inviteCode } }, { returnDocument: "after" }).lean();
}

export function buildInviteUrl(inviteCode) {
  return `${config.frontendUrl.replace(/\/+$/, "")}/rooms/join/${inviteCode}`;
}

export async function createRoom(ownerId, input) {
  let code = generateRoomCode();
  for (let i = 0; i < 5; i++) {
    const exists = await Room.exists({ code });
    if (!exists) break;
    code = generateRoomCode();
  }

  let inviteCode = generateInviteCode();
  while (await Room.exists({ inviteCode })) {
    inviteCode = generateInviteCode();
  }

  const room = await Room.create({
    name: input.name,
    description: input.description ?? "",
    code,
    inviteCode,
    visibility: input.visibility ?? "public",
    maxMembers: input.maxMembers ?? 20,
    competitionType: input.competitionType ?? "both",
    allowLateJoin: input.allowLateJoin ?? true,
    allowHistoricalScoring: input.allowHistoricalScoring ?? false,
    timezone: input.timezone ?? "UTC",
    ownerId,
  });

  await RoomMember.create({
    roomId: room._id,
    userId: ownerId,
    role: "owner",
  });

  return serializeRoomSummary(room, { memberCount: 1, myRole: "owner" });
}

export function serializeRoomSummary(r, extra = {}) {
  return {
    id: r._id.toString(),
    name: r.name,
    description: r.description ?? "",
    code: r.code,
    inviteCode: r.inviteCode,
    inviteUrl: buildInviteUrl(r.inviteCode),
    visibility: r.visibility,
    maxMembers: r.maxMembers,
    competitionType: r.competitionType,
    allowLateJoin: r.allowLateJoin,
    allowHistoricalScoring: r.allowHistoricalScoring,
    timezone: r.timezone,
    ownerId: r.ownerId.toString(),
    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
    ...extra,
  };
}

export async function listRoomsForUser(userId, { page = 1, limit = 30 } = {}) {
  const safeLimit = Math.min(Math.max(1, Math.floor(Number(limit) || 30)), 50);
  const safePage = Math.max(1, Math.floor(Number(page) || 1));
  const skip = (safePage - 1) * safeLimit;
  const myMemberships = await RoomMember.find({ userId }).lean();
  const myRoomIds = myMemberships.map((m) => m.roomId);
  const myRoleByRoom = new Map(myMemberships.map((m) => [m.roomId.toString(), m.role]));
  const discoverFilter = { visibility: "public", _id: { $nin: myRoomIds } };

  const [myRooms, publicRooms, discoverTotal, pendingInvites] = await Promise.all([
    Room.find({ _id: { $in: myRoomIds } }).sort({ createdAt: -1 }).lean(),
    Room.find(discoverFilter).sort({ createdAt: -1 }).skip(skip).limit(safeLimit).lean(),
    Room.countDocuments(discoverFilter),
    RoomInvitation.find({ inviteeId: userId, status: "pending" }).sort({ createdAt: -1 }).lean(),
  ]);

  const inviteRoomIds = pendingInvites.map((i) => i.roomId);
  const inviteRooms = await Room.find({ _id: { $in: inviteRoomIds } }).lean();
  const inviteRoomMap = new Map(inviteRooms.map((r) => [r._id.toString(), r]));

  const inviterIds = Array.from(new Set(pendingInvites.map((i) => i.inviterId.toString())));
  const allOwnerIds = Array.from(
    new Set([
      ...myRooms.map((r) => r.ownerId.toString()),
      ...publicRooms.map((r) => r.ownerId.toString()),
      ...inviterIds,
    ])
  );
  const users = await PlatformUser.find({ _id: { $in: allOwnerIds } })
    .select("username displayName avatarUrl")
    .lean();
  const userMap = new Map(users.map((u) => [u._id.toString(), u]));

  const countIds = [...myRooms, ...publicRooms].map((r) => r._id);
  const memberCountsAgg = await RoomMember.aggregate([
    { $match: { roomId: { $in: countIds } } },
    { $group: { _id: "$roomId", count: { $sum: 1 } } },
  ]);
  const countMap = new Map(memberCountsAgg.map((c) => [c._id.toString(), c.count]));

  const decorate = (r) => {
    const owner = userMap.get(r.ownerId.toString());
    return serializeRoomSummary(r, {
      memberCount: countMap.get(r._id.toString()) ?? 0,
      myRole: myRoleByRoom.get(r._id.toString()) ?? null,
      owner: owner
        ? { id: owner._id.toString(), username: owner.username, displayName: owner.displayName, avatarUrl: owner.avatarUrl ?? null }
        : null,
    });
  };

  return {
    owned: myRooms.filter((r) => r.ownerId.toString() === userId).map(decorate),
    joined: myRooms.filter((r) => r.ownerId.toString() !== userId).map(decorate),
    discover: publicRooms.map(decorate),
    discoverPagination: {
      page: safePage,
      limit: safeLimit,
      total: discoverTotal,
      totalPages: Math.max(1, Math.ceil(discoverTotal / safeLimit)),
      hasMore: safePage * safeLimit < discoverTotal,
    },
    invitations: pendingInvites
      .map((inv) => {
        const room = inviteRoomMap.get(inv.roomId.toString());
        const inviter = userMap.get(inv.inviterId.toString());
        if (!room) return null;
        return {
          id: inv._id.toString(),
          roomId: room._id.toString(),
          roomName: room.name,
          roomCode: room.code,
          visibility: room.visibility,
          competitionType: room.competitionType,
          inviter: inviter
            ? { username: inviter.username, displayName: inviter.displayName }
            : null,
          createdAt: inv.createdAt?.toISOString() ?? null,
        };
      })
      .filter(Boolean),
  };
}

export async function previewRoomByInviteCode(inviteCode, viewerUserId) {
  const room = await Room.findOne({ inviteCode }).lean();
  if (!room) return null;

  const [owner, memberCount, existingMembership] = await Promise.all([
    PlatformUser.findById(room.ownerId).select("username displayName avatarUrl").lean(),
    RoomMember.countDocuments({ roomId: room._id }),
    viewerUserId ? RoomMember.findOne({ roomId: room._id, userId: viewerUserId }).lean() : null,
  ]);

  return {
    id: room._id.toString(),
    name: room.name,
    description: room.description ?? "",
    visibility: room.visibility,
    competitionType: room.competitionType,
    maxMembers: room.maxMembers,
    memberCount,
    allowLateJoin: room.allowLateJoin,
    timezone: room.timezone,
    isMember: Boolean(existingMembership),
    isFull: memberCount >= room.maxMembers,
    owner: owner
      ? { id: owner._id.toString(), username: owner.username, displayName: owner.displayName, avatarUrl: owner.avatarUrl ?? null }
      : null,
  };
}

async function joinRoomDoc(room, userId) {
  const existing = await RoomMember.findOne({ roomId: room._id, userId });
  if (existing) return { alreadyMember: true, roomId: room._id.toString() };

  await assertLateJoinAllowed(room);

  const count = await RoomMember.countDocuments({ roomId: room._id });
  if (count >= room.maxMembers) {
    throw Object.assign(new Error("This room is full"), { status: 400 });
  }

  await RoomMember.create({
    roomId: room._id,
    userId,
    role: "member",
  });

  // Mark any pending invite as accepted
  await RoomInvitation.updateOne(
    { roomId: room._id, inviteeId: userId, status: "pending" },
    { $set: { status: "accepted" } }
  );

  return { alreadyMember: false, roomId: room._id.toString() };
}

export async function joinByInviteCode(inviteCode, userId) {
  const room = await Room.findOne({ inviteCode }).lean();
  if (!room) throw Object.assign(new Error("Invalid invitation link"), { status: 404 });
  return joinRoomDoc(room, userId);
}

export async function joinByRoomCode(code, userId) {
  const room = await Room.findOne({ code: code.trim().toUpperCase() }).lean();
  if (!room) throw Object.assign(new Error("Room code not found"), { status: 404 });
  return joinRoomDoc(room, userId);
}

export async function getRoomDetail(roomId, viewerUserId) {
  if (!mongoose.Types.ObjectId.isValid(roomId)) return null;
  const room = await Room.findById(roomId).lean();
  if (!room) return null;

  const membership = await RoomMember.findOne({ roomId: room._id, userId: viewerUserId }).lean();
  if (room.visibility === "private" && !membership) {
    throw Object.assign(new Error("This room is private. Join with an invite link or room code."), { status: 403 });
  }

  const members = await RoomMember.find({ roomId: room._id }).sort({ joinedAt: 1 }).lean();
  const userIds = members.map((m) => m.userId);
  const [users, conns, pendingInvites, history] = await Promise.all([
    PlatformUser.find({ _id: { $in: userIds } })
      .select("username displayName avatarUrl xp level rating streakCurrent")
      .lean(),
    LeetCodeConnection.find({ platformUserId: { $in: userIds } }).lean(),
    membership && ["owner", "admin"].includes(membership.role)
      ? RoomInvitation.find({ roomId: room._id, status: "pending" }).lean()
      : [],
    getRoomCompetitionHistory(room._id, 20),
  ]);

  const lcIds = conns.map((c) => c.leetcodeUserId).filter(Boolean);
  const lcUsers = await LeetCodeUser.find({ _id: { $in: lcIds } }).lean();

  const usersById = new Map(users.map((u) => [u._id.toString(), u]));
  const connsByUserId = new Map(conns.map((c) => [c.platformUserId.toString(), c]));
  const lcUsersById = new Map(lcUsers.map((u) => [u._id.toString(), u]));

  const dailyWindow = getDailyWindow(new Date(), room.timezone);
  const weeklyWindow = getWeeklyWindow(new Date(), room.timezone);
  const emptyBoard = (type, win) => ({
    type,
    periodKey: win.periodKey,
    timezone: room.timezone || "UTC",
    startsAt: win.startsAt.toISOString(),
    endsAt: win.endsAt.toISOString(),
    entries: [],
  });

  const [daily, weekly, overall] = await Promise.all([
    room.competitionType !== "weekly"
      ? computeRoomLeaderboard(room, members, usersById, connsByUserId, lcUsersById, {
          type: "daily",
          window: dailyWindow,
        })
      : emptyBoard("daily", dailyWindow),
    room.competitionType !== "daily"
      ? computeRoomLeaderboard(room, members, usersById, connsByUserId, lcUsersById, {
          type: "weekly",
          window: weeklyWindow,
        })
      : emptyBoard("weekly", weeklyWindow),
    computeRoomLeaderboard(room, members, usersById, connsByUserId, lcUsersById, {
      type: "overall",
      window: null,
    }),
  ]);

  let pendingInvitations = [];
  if (pendingInvites.length) {
    const inviteeIds = pendingInvites.map((i) => i.inviteeId);
    const invitees = await PlatformUser.find({ _id: { $in: inviteeIds } })
      .select("username displayName avatarUrl")
      .lean();
    const inviteeMap = new Map(invitees.map((u) => [u._id.toString(), u]));
    pendingInvitations = pendingInvites.map((i) => {
      const u = inviteeMap.get(i.inviteeId.toString());
      return {
        id: i._id.toString(),
        invitee: u ? { id: u._id.toString(), username: u.username, displayName: u.displayName, avatarUrl: u.avatarUrl ?? null } : null,
        createdAt: i.createdAt?.toISOString() ?? null,
      };
    });
  }

  const owner = usersById.get(room.ownerId.toString());

  return {
    room: serializeRoomSummary(room, {
      memberCount: members.length,
      myRole: membership?.role ?? null,
      owner: owner
        ? { id: owner._id.toString(), username: owner.username, displayName: owner.displayName, avatarUrl: owner.avatarUrl ?? null }
        : null,
    }),
    members: members.map((m) => {
      const uid = m.userId.toString();
      const u = usersById.get(uid);
      const c = connsByUserId.get(uid);
      return {
        userId: uid,
        username: u?.username ?? "unknown",
        displayName: u?.displayName ?? "Unknown",
        avatarUrl: u?.avatarUrl ?? null,
        leetcodeUsername: c?.username ?? null,
        leetcodeVerified: Boolean(c?.verified),
        role: m.role,
        joinedAt: m.joinedAt.toISOString(),
        dailyWins: m.dailyWins ?? 0,
        weeklyWins: m.weeklyWins ?? 0,
        xp: u?.xp ?? 0,
        level: u?.level ?? "Bronze",
        rating: u?.rating ?? 1200,
      };
    }),
    leaderboards: { daily, weekly, overall },
    history,
    pendingInvitations,
  };
}

export async function syncRoomMembers(roomId, requesterId) {
  const membership = await RoomMember.findOne({ roomId, userId: requesterId }).lean();
  if (!membership) throw Object.assign(new Error("Join the room to sync members"), { status: 403 });

  const members = await RoomMember.find({ roomId }).lean();
  const userIds = members.map((m) => m.userId);
  const conns = await LeetCodeConnection.find({ platformUserId: { $in: userIds } }).lean();

  const results = await Promise.allSettled(
    conns
      .filter((c) => c.leetcodeUserId)
      .map((c) => syncUser({ userId: c.leetcodeUserId.toString() }))
  );

  const synced = results.filter((r) => r.status === "fulfilled" && r.value.ok).length;
  const failed = results.length - synced;
  return { total: results.length, synced, failed };
}
