import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, default: "", maxlength: 400 },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    inviteCode: { type: String, required: true, unique: true, trim: true },
    visibility: { type: String, enum: ["public", "private"], default: "public" },
    maxMembers: { type: Number, default: 20, min: 2, max: 200 },
    competitionType: { type: String, enum: ["daily", "weekly", "both"], default: "both" },
    allowLateJoin: { type: Boolean, default: true },
    allowHistoricalScoring: { type: Boolean, default: false },
    timezone: { type: String, default: "UTC" },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "PlatformUser", required: true, index: true },
  },
  { timestamps: true }
);

roomSchema.index({ visibility: 1, createdAt: -1 });

export const Room = mongoose.model("Room", roomSchema);
