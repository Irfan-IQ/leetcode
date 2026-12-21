import mongoose from "mongoose";

const userBadgeSchema = new mongoose.Schema({
  legacyId: { type: String, index: true, sparse: true },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "LeetCodeUser",
    required: true,
  },
  externalId: { type: String, required: true },
  name: { type: String, required: true },
  displayName: { type: String, default: null },
  icon: { type: String, default: null },
  description: { type: String, default: null },
  category: { type: String, default: null },
  earnedAt: { type: Date, default: null },
});

userBadgeSchema.index({ userId: 1, externalId: 1 }, { unique: true });

export const UserBadge = mongoose.model("UserBadge", userBadgeSchema);
