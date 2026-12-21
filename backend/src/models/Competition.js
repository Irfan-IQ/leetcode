import mongoose from "mongoose";

const competitionSchema = new mongoose.Schema(
  {
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
    type: { type: String, enum: ["daily", "weekly"], required: true },
    periodKey: { type: String, required: true }, // e.g. "2026-12-21" or "2026-W52"
    timezone: { type: String, default: "UTC" },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    status: { type: String, enum: ["active", "finalized"], default: "active" },
    finalizedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

competitionSchema.index({ roomId: 1, type: 1, periodKey: 1 }, { unique: true });
competitionSchema.index({ status: 1, endsAt: 1 });

export const Competition = mongoose.model("Competition", competitionSchema);
