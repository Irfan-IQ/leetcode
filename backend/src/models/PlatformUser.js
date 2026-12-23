import mongoose from "mongoose";

const platformUserSchema = new mongoose.Schema(
  {
    legacyId: { type: String, index: true, sparse: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true },
    displayName: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    avatarUrl: { type: String, default: null },
    bio: { type: String, default: null },
    profileVisible: { type: Boolean, default: true },
    friendsOpen: { type: Boolean, default: true },
    xp: { type: Number, default: 0 },
    level: { type: String, default: "Bronze" },
    rating: { type: Number, default: 1200 },
    streakCurrent: { type: Number, default: 0 },
    streakLongest: { type: Number, default: 0 },
    tokenVersion: { type: Number, default: 0 },
    isAdmin: { type: Boolean, default: false },
    lastSeenAt: { type: Date, default: null },
  },
  { timestamps: true }
);

platformUserSchema.index({ xp: -1 });
platformUserSchema.index({ rating: -1 });

export const PlatformUser = mongoose.model("PlatformUser", platformUserSchema);
