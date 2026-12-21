import mongoose from "mongoose";

const leetCodeUserSchema = new mongoose.Schema(
  {
    legacyId: { type: String, index: true, sparse: true },
    username: { type: String, required: true, unique: true, trim: true },
    realName: { type: String, default: null },
    avatar: { type: String, default: null },
    country: { type: String, default: null },
    ranking: { type: Number, default: null, index: true },
    reputation: { type: Number, default: null },
    lastSyncedAt: { type: Date, default: null },
    syncStatus: { type: String, enum: ["ok", "error", "pending", null], default: "pending" },
    syncError: { type: String, default: null },
    syncGapDetected: { type: Boolean, default: false },
    syncGapNote: { type: String, default: null },
  },
  { timestamps: true }
);

leetCodeUserSchema.index({ createdAt: -1 });

export const LeetCodeUser = mongoose.model("LeetCodeUser", leetCodeUserSchema);
