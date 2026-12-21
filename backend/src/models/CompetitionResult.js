import mongoose from "mongoose";

const competitionResultSchema = new mongoose.Schema(
  {
    competitionId: { type: mongoose.Schema.Types.ObjectId, ref: "Competition", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "PlatformUser", required: true },
    rank: { type: Number, required: true },
    solvedCount: { type: Number, default: 0 },
    easyCount: { type: Number, default: 0 },
    mediumCount: { type: Number, default: 0 },
    hardCount: { type: Number, default: 0 },
    lastSolveAt: { type: Date, default: null },
    isWinner: { type: Boolean, default: false },
    isJointWinner: { type: Boolean, default: false },
    dataComplete: { type: Boolean, default: true },
  },
  { timestamps: true }
);

competitionResultSchema.index({ competitionId: 1, userId: 1 }, { unique: true });
competitionResultSchema.index({ userId: 1, isWinner: 1 });

export const CompetitionResult = mongoose.model("CompetitionResult", competitionResultSchema);
