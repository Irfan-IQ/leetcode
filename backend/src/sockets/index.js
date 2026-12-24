import mongoose from "mongoose";
import { Server } from "socket.io";
import { config } from "../config/env.js";
import { verifyAuthToken } from "../utils/jwt.js";
import { PlatformUser, Room, RoomMember } from "../models/index.js";

let ioInstance = null;

function parseCookies(header) {
  const map = {};
  if (!header) return map;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    map[key] = decodeURIComponent(val);
  }
  return map;
}

export function initSockets(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: config.corsOrigins,
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers?.cookie);
      const token = cookies[config.cookieName] || socket.handshake.auth?.token;
      if (!token) return next();
      const payload = verifyAuthToken(token);
      if (payload?.sub) {
        const user = await PlatformUser.findById(payload.sub)
          .select("_id tokenVersion username")
          .lean();
        if (user && (user.tokenVersion ?? 0) === (payload.tv ?? 0)) {
          socket.data.userId = user._id.toString();
          socket.data.username = user.username;
        }
      }
      next();
    } catch {
      next();
    }
  });

  io.on("connection", (socket) => {
    if (socket.data.userId) {
      socket.join(`user:${socket.data.userId}`);
    }

    socket.on("room:join", async (roomId, cb) => {
      try {
        if (!roomId || !mongoose.Types.ObjectId.isValid(roomId) || !socket.data.userId) {
          if (typeof cb === "function") cb({ ok: false, error: "unauthorized" });
          return;
        }
        const room = await Room.findById(roomId).select("visibility").lean();
        if (!room) {
          if (typeof cb === "function") cb({ ok: false, error: "not found" });
          return;
        }
        if (room.visibility === "private") {
          const isMember = await RoomMember.exists({ roomId, userId: socket.data.userId });
          if (!isMember) {
            if (typeof cb === "function") cb({ ok: false, error: "forbidden" });
            return;
          }
        }
        socket.join(`room:${roomId}`);
        if (typeof cb === "function") cb({ ok: true });
      } catch {
        if (typeof cb === "function") cb({ ok: false });
      }
    });

    socket.on("room:leave", (roomId) => {
      if (roomId) socket.leave(`room:${roomId}`);
    });

    socket.on("disconnect", () => {});
  });

  ioInstance = io;
  return io;
}

export function getIO() {
  return ioInstance;
}

export function emitRoomUpdate(roomId, event = "room:updated", payload = {}) {
  if (!ioInstance) return;
  ioInstance.to(`room:${roomId}`).emit(event, { roomId, ...payload });
}
