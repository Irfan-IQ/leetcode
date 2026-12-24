import mongoose from "mongoose";

const problemMetaSchema = new mongoose.Schema(
  {
    titleSlug: { type: String, required: true, unique: true, trim: true },
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], required: true },
  },
  { timestamps: true }
);

export const ProblemMeta = mongoose.model("ProblemMeta", problemMetaSchema);
