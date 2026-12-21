import mongoose from "mongoose";

const leetCodeSubmissionSchema = new mongoose.Schema(
  {
    leetcodeUserId: { type: mongoose.Schema.Types.ObjectId, ref: "LeetCodeUser", required: true },
    externalId: { type: String, required: true },
    title: { type: String, required: true },
    titleSlug: { type: String, required: true },
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard", null], default: null },
    status: { type: String, default: "Accepted" },
    submittedAt: { type: Date, required: true },
    observedAt: { type: Date, default: Date.now },
    verified: { type: Boolean, default: true },
  },
  { timestamps: false }
);

leetCodeSubmissionSchema.index({ leetcodeUserId: 1, externalId: 1 }, { unique: true });
leetCodeSubmissionSchema.index({ leetcodeUserId: 1, submittedAt: -1 });
leetCodeSubmissionSchema.index({ leetcodeUserId: 1, titleSlug: 1 });

export const LeetCodeSubmission = mongoose.model("LeetCodeSubmission", leetCodeSubmissionSchema);
