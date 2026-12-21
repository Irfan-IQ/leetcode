import mongoose from "mongoose";

const roomMemberSchema = new mongoose.Schema(
  {
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "PlatformUser", required: true },
    role: { type: String, enum: ["owner", "admin", "member"], default: "member" },
    joinedAt: { type: Date, default: Date.now },
    dailyWins: { type: Number, default: 0 },
    weeklyWins: { type: Number, default: 0 },
  },
  { timestamps: true }
);

roomMemberSchema.index({ roomId: 1, userId: 1 }, { unique: true });
roomMemberSchema.index({ userId: 1 });

export const RoomMember = mongoose.model("RoomMember", roomMemberSchema);
