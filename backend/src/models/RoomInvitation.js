import mongoose from "mongoose";

const roomInvitationSchema = new mongoose.Schema(
  {
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
    inviterId: { type: mongoose.Schema.Types.ObjectId, ref: "PlatformUser", required: true },
    inviteeId: { type: mongoose.Schema.Types.ObjectId, ref: "PlatformUser", required: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "declined", "revoked"],
      default: "pending",
    },
  },
  { timestamps: true }
);

roomInvitationSchema.index({ roomId: 1, inviteeId: 1 }, { unique: true });
roomInvitationSchema.index({ inviteeId: 1, status: 1 });

export const RoomInvitation = mongoose.model("RoomInvitation", roomInvitationSchema);
