import { z } from "zod";
import { PlatformUser, Room, RoomInvitation, RoomMember, Competition, CompetitionResult } from "../models/index.js";
import {
  assertLateJoinAllowed,
  createRoom,
  getRoomDetail,
  joinByInviteCode,
  joinByRoomCode,
  listRoomsForUser,
  previewRoomByInviteCode,
  rotateRoomInviteCode,
  serializeRoomSummary,
  syncRoomMembers,
} from "../services/roomService.js";
import { emitRoomUpdate, getIO } from "../sockets/index.js";
import { parsePagination } from "../utils/pagination.js";

function isValidTimeZone(tz) {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

const timezoneSchema = z
  .string()
  .trim()
  .min(1)
  .max(60)
  .refine(isValidTimeZone, "Invalid IANA timezone");

const createRoomSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(400).optional(),
  visibility: z.enum(["public", "private"]).optional(),
  maxMembers: z.number().int().min(2).max(200).optional(),
  competitionType: z.enum(["daily", "weekly", "both"]).optional(),
  allowLateJoin: z.boolean().optional(),
  allowHistoricalScoring: z.boolean().optional(),
  timezone: timezoneSchema.optional(),
});

const updateRoomSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(400).optional(),
  visibility: z.enum(["public", "private"]).optional(),
  maxMembers: z.number().int().min(2).max(200).optional(),
  competitionType: z.enum(["daily", "weekly", "both"]).optional(),
  allowLateJoin: z.boolean().optional(),
  allowHistoricalScoring: z.boolean().optional(),
  timezone: timezoneSchema.optional(),
});

export async function list(req, res, next) {
  try {
    const { page, limit } = parsePagination(req.query, { defaultLimit: 30, maxLimit: 50 });
    const data = await listRoomsForUser(req.userId, { page, limit });
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const body = createRoomSchema.parse(req.body);
    const room = await createRoom(req.userId, body);
    res.status(201).json({ room });
  } catch (err) {
    next(err);
  }
}

export async function previewInvite(req, res, next) {
  try {
    const preview = await previewRoomByInviteCode(req.params.inviteCode, req.userId);
    if (!preview) return res.status(404).json({ error: "Invitation link not found or expired" });
    res.json({ room: preview });
  } catch (err) {
    next(err);
  }
}

export async function joinInvite(req, res, next) {
  try {
    const result = await joinByInviteCode(req.params.inviteCode, req.userId);
    if (!result.alreadyMember) {
      emitRoomUpdate(result.roomId, "room:updated", { reason: "member_joined" });
    }
    res.json(result);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
}

export async function joinCode(req, res, next) {
  try {
    const { code } = z.object({ code: z.string().trim().min(4).max(12) }).parse(req.body);
    const result = await joinByRoomCode(code, req.userId);
    if (!result.alreadyMember) {
      emitRoomUpdate(result.roomId, "room:updated", { reason: "member_joined" });
    }
    res.json(result);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
}

export async function detail(req, res, next) {
  try {
    const data = await getRoomDetail(req.params.id, req.userId);
    if (!data) return res.status(404).json({ error: "Room not found" });
    res.json(data);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const body = updateRoomSchema.parse(req.body);
    const membership = await RoomMember.findOne({ roomId: req.params.id, userId: req.userId }).lean();
    if (!membership || !["owner", "admin"].includes(membership.role)) {
      return res.status(403).json({ error: "Only room owners or admins can update settings" });
    }
    if (body.maxMembers !== undefined) {
      const currentCount = await RoomMember.countDocuments({ roomId: req.params.id });
      if (body.maxMembers < currentCount) {
        return res.status(400).json({
          error: `Max members cannot be less than current member count (${currentCount})`,
        });
      }
    }
    const room = await Room.findByIdAndUpdate(req.params.id, { $set: body }, { returnDocument: "after" }).lean();
    if (!room) return res.status(404).json({ error: "Room not found" });
    emitRoomUpdate(room._id.toString(), "room:updated", { reason: "settings_changed" });
    res.json({ room: serializeRoomSummary(room, { myRole: membership.role }) });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const room = await Room.findById(req.params.id).lean();
    if (!room) return res.status(404).json({ error: "Room not found" });
    if (room.ownerId.toString() !== req.userId) {
      return res.status(403).json({ error: "Only the room owner can delete this room" });
    }
    const comps = await Competition.find({ roomId: room._id }).select("_id").lean();
    const compIds = comps.map((c) => c._id);
    await Promise.all([
      CompetitionResult.deleteMany({ competitionId: { $in: compIds } }),
      Competition.deleteMany({ roomId: room._id }),
      RoomInvitation.deleteMany({ roomId: room._id }),
      RoomMember.deleteMany({ roomId: room._id }),
      Room.deleteOne({ _id: room._id }),
    ]);
    emitRoomUpdate(room._id.toString(), "room:deleted", {});
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function leave(req, res, next) {
  try {
    const room = await Room.findById(req.params.id).lean();
    if (!room) return res.status(404).json({ error: "Room not found" });
    if (room.ownerId.toString() === req.userId) {
      return res.status(400).json({ error: "Transfer ownership or delete the room before leaving" });
    }
    await RoomMember.deleteOne({ roomId: room._id, userId: req.userId });
    emitRoomUpdate(room._id.toString(), "room:updated", { reason: "member_left" });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function removeMember(req, res, next) {
  try {
    const room = await Room.findById(req.params.id).lean();
    if (!room) return res.status(404).json({ error: "Room not found" });
    const requester = await RoomMember.findOne({ roomId: room._id, userId: req.userId }).lean();
    if (!requester || !["owner", "admin"].includes(requester.role)) {
      return res.status(403).json({ error: "Not authorized to remove members" });
    }
    if (req.params.userId === room.ownerId.toString()) {
      return res.status(400).json({ error: "Cannot remove the room owner" });
    }
    const targetMember = await RoomMember.findOne({ roomId: room._id, userId: req.params.userId }).lean();
    if (!targetMember) {
      return res.status(404).json({ error: "Member not found" });
    }
    if (targetMember.role === "admin" && requester.role !== "owner") {
      return res.status(403).json({ error: "Only the room owner can remove an admin" });
    }
    await RoomMember.deleteOne({ roomId: room._id, userId: req.params.userId });
    emitRoomUpdate(room._id.toString(), "room:updated", { reason: "member_removed" });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function inviteUser(req, res, next) {
  try {
    const { username } = z.object({ username: z.string().trim().min(1) }).parse(req.body);
    const room = await Room.findById(req.params.id).lean();
    if (!room) return res.status(404).json({ error: "Room not found" });
    const requester = await RoomMember.findOne({ roomId: room._id, userId: req.userId }).lean();
    if (!requester || !["owner", "admin"].includes(requester.role)) {
      return res.status(403).json({ error: "Only owners or admins can send invitations" });
    }
    const target = await PlatformUser.findOne({
      $or: [{ usernameLower: username.toLowerCase() }, { username }],
    }).lean();
    if (!target) return res.status(404).json({ error: `User "@${username}" not found` });

    const alreadyMember = await RoomMember.exists({ roomId: room._id, userId: target._id });
    if (alreadyMember) return res.status(409).json({ error: `@${username} is already in this room` });

    const invite = await RoomInvitation.findOneAndUpdate(
      { roomId: room._id, inviteeId: target._id },
      {
        $set: {
          inviterId: req.userId,
          status: "pending",
        },
      },
      { upsert: true, returnDocument: "after" }
    );

    const io = getIO();
    if (io) {
      io.to(`user:${target._id.toString()}`).emit("room:invited", {
        roomId: room._id.toString(),
        roomName: room.name,
      });
    }

    res.status(201).json({
      invitation: {
        id: invite._id.toString(),
        invitee: { id: target._id.toString(), username: target.username, displayName: target.displayName },
        status: invite.status,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function respondInvitation(req, res, next) {
  try {
    const { action } = z.object({ action: z.enum(["accept", "decline"]) }).parse(req.body);
    const inv = await RoomInvitation.findById(req.params.inviteId);
    if (!inv || inv.inviteeId.toString() !== req.userId) {
      return res.status(404).json({ error: "Invitation not found" });
    }
    if (inv.status !== "pending") {
      return res.status(400).json({ error: "Invitation is no longer pending" });
    }

    if (action === "decline") {
      inv.status = "declined";
      await inv.save();
      return res.json({ ok: true, status: "declined" });
    }

    const room = await Room.findById(inv.roomId).lean();
    if (!room) return res.status(404).json({ error: "Room no longer exists" });

    try {
      await assertLateJoinAllowed(room);
    } catch (err) {
      if (err.status) return res.status(err.status).json({ error: err.message });
      throw err;
    }

    const count = await RoomMember.countDocuments({ roomId: room._id });
    if (count >= room.maxMembers) {
      return res.status(400).json({ error: "This room is full" });
    }

    await RoomMember.findOneAndUpdate(
      { roomId: room._id, userId: req.userId },
      { $setOnInsert: { role: "member" } },
      { upsert: true }
    );
    inv.status = "accepted";
    await inv.save();

    emitRoomUpdate(room._id.toString(), "room:updated", { reason: "member_joined" });
    res.json({ ok: true, status: "accepted", roomId: room._id.toString() });
  } catch (err) {
    next(err);
  }
}

export async function transferOwnership(req, res, next) {
  try {
    const { userId } = z.object({ userId: z.string().min(1) }).parse(req.body);
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ error: "Room not found" });
    if (room.ownerId.toString() !== req.userId) {
      return res.status(403).json({ error: "Only the room owner can transfer ownership" });
    }
    const targetMember = await RoomMember.findOne({ roomId: room._id, userId });
    if (!targetMember) return res.status(404).json({ error: "Target user is not a member" });

    await RoomMember.updateOne({ roomId: room._id, userId: req.userId }, { $set: { role: "admin" } });
    targetMember.role = "owner";
    await targetMember.save();
    room.ownerId = targetMember.userId;
    await room.save();

    emitRoomUpdate(room._id.toString(), "room:updated", { reason: "ownership_transferred" });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function revokeInvitation(req, res, next) {
  try {
    const requester = await RoomMember.findOne({ roomId: req.params.id, userId: req.userId }).lean();
    if (!requester || !["owner", "admin"].includes(requester.role)) {
      return res.status(403).json({ error: "Only owners or admins can revoke invitations" });
    }
    const inv = await RoomInvitation.findOneAndUpdate(
      { _id: req.params.inviteId, roomId: req.params.id, status: "pending" },
      { $set: { status: "revoked" } },
      { returnDocument: "after" }
    ).lean();
    if (!inv) return res.status(404).json({ error: "Pending invitation not found" });
    emitRoomUpdate(req.params.id, "room:updated", { reason: "invitation_revoked" });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function rotateInvite(req, res, next) {
  try {
    const requester = await RoomMember.findOne({ roomId: req.params.id, userId: req.userId }).lean();
    if (!requester || !["owner", "admin"].includes(requester.role)) {
      return res.status(403).json({ error: "Only owners or admins can rotate the invite link" });
    }
    const room = await rotateRoomInviteCode(req.params.id);
    if (!room) return res.status(404).json({ error: "Room not found" });
    emitRoomUpdate(req.params.id, "room:updated", { reason: "invite_rotated" });
    res.json({ room: serializeRoomSummary(room, { myRole: requester.role }) });
  } catch (err) {
    next(err);
  }
}

export async function sync(req, res, next) {
  try {
    const result = await syncRoomMembers(req.params.id, req.userId);
    emitRoomUpdate(req.params.id, "room:updated", { reason: "synced" });
    res.json(result);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
}
