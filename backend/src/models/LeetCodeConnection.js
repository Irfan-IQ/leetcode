import mongoose from "mongoose";

const leetCodeConnectionSchema = new mongoose.Schema(
  {
    legacyId: { type: String, index: true, sparse: true },
    platformUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PlatformUser",
      required: true,
      unique: true,
    },
    leetcodeUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LeetCodeUser",
      default: null,
    },
    username: { type: String, required: true, trim: true, index: true },
    verified: { type: Boolean, default: false },
    verificationToken: { type: String, default: null },
    verificationMethod: { type: String, default: null },
    connectedAt: { type: Date, default: Date.now },
    verifiedAt: { type: Date, default: null },
    lastSyncedAt: { type: Date, default: null },
    lastSubmissionSyncAt: { type: Date, default: null },
    submissionDataStatus: { type: String, default: null },
  },
  { timestamps: true }
);

export const LeetCodeConnection = mongoose.model("LeetCodeConnection", leetCodeConnectionSchema);
