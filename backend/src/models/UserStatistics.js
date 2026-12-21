import mongoose from "mongoose";

const userStatisticsSchema = new mongoose.Schema(
  {
    legacyId: { type: String, index: true, sparse: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LeetCodeUser",
      required: true,
      unique: true,
    },
    totalSolved: { type: Number, default: 0 },
    easySolved: { type: Number, default: 0 },
    mediumSolved: { type: Number, default: 0 },
    hardSolved: { type: Number, default: 0 },
    totalEasy: { type: Number, default: 0 },
    totalMedium: { type: Number, default: 0 },
    totalHard: { type: Number, default: 0 },
    totalSubmissions: { type: Number, default: 0 },
    acceptedSubmissions: { type: Number, default: 0 },
    acceptanceRate: { type: Number, default: null },
    contestRating: { type: Number, default: null },
    contestsAttended: { type: Number, default: null },
    globalRanking: { type: Number, default: null },
    topPercentage: { type: Number, default: null },
  },
  { timestamps: true }
);

userStatisticsSchema.index({ totalSolved: -1 });

export const UserStatistics = mongoose.model("UserStatistics", userStatisticsSchema);
