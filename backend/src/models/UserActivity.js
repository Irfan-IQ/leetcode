import mongoose from "mongoose";

const userActivitySchema = new mongoose.Schema({
  legacyId: { type: String, index: true, sparse: true },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "LeetCodeUser",
    required: true,
  },
  activityDate: { type: String, required: true }, // YYYY-MM-DD UTC
  submissionCount: { type: Number, required: true, default: 0 },
});

userActivitySchema.index({ userId: 1, activityDate: 1 }, { unique: true });

export const UserActivity = mongoose.model("UserActivity", userActivitySchema);
