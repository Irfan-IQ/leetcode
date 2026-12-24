import mongoose from "mongoose";

const syncLogSchema = new mongoose.Schema(
  {
    legacyId: { type: String, index: true, sparse: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "LeetCodeUser", default: null },
    username: { type: String, default: null },
    status: { type: String, enum: ["ok", "error"], required: true },
    message: { type: String, default: null },
    durationMs: { type: Number, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

syncLogSchema.index({ userId: 1, createdAt: -1 });
syncLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

export const SyncLog = mongoose.model("SyncLog", syncLogSchema);
