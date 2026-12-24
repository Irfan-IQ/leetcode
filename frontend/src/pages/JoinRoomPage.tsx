import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, ArrowRight, Globe, Loader2, Lock, Users } from "lucide-react";
import { roomsApi, type InvitePreviewPayload } from "@/lib/roomsApi";
import { useAuth } from "@/lib/authContext";
import { useToast } from "@/components/Toast";

export function JoinRoomPage() {
  const { inviteCode = "" } = useParams<{ inviteCode: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();

  const [room, setRoom] = useState<InvitePreviewPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!inviteCode) return;
    setError(null);
    roomsApi
      .previewInvite(inviteCode)
      .then((res) => setRoom(res.room))
      .catch((err) => setError(err instanceof Error ? err.message : "Invalid invite link"));
  }, [inviteCode]);

  async function doJoin() {
    setBusy(true);
    try {
      const res = await roomsApi.joinByInvite(inviteCode);
      toast.success(res.alreadyMember ? "You're already in this room" : `Joined ${room?.name}`);
      navigate(`/rooms/${res.roomId}`, { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not join room");
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <main className="max-w-lg mx-auto px-4 py-20">
        <div className="card text-center space-y-3 py-10">
          <AlertCircle className="mx-auto text-danger" size={28} />
          <h1 className="text-ink text-xl font-semibold">Invite link unavailable</h1>
          <p className="text-muted text-sm">{error}</p>
          <Link to="/rooms" className="btn-ghost inline-flex mt-2">
            Go to Rooms
          </Link>
        </div>
      </main>
    );
  }

  if (!room || authLoading) {
    return (
      <main className="max-w-lg mx-auto px-4 py-24 flex justify-center">
        <Loader2 className="animate-spin text-muted" />
      </main>
    );
  }

  const returnPath = `/rooms/join/${inviteCode}`;

  return (
    <main className="max-w-lg mx-auto px-4 py-16">
      <div className="card space-y-5 p-7">
        <div className="flex items-center justify-between">
          <span className="pill bg-accent/15 text-accent">Room invite</span>
          <span className="pill bg-panel2 border border-line text-muted">
            {room.visibility === "private" ? <Lock size={11} /> : <Globe size={11} />}
            {room.visibility}
          </span>
        </div>

        <div>
          <h1 className="text-ink text-2xl font-semibold tracking-tight">{room.name}</h1>
          {room.description && <p className="text-muted text-sm mt-1.5">{room.description}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg border border-line bg-panel2 p-3">
            <div className="text-muted">Owner</div>
            <div className="text-ink font-medium mt-0.5">{room.owner?.displayName ?? "—"}</div>
          </div>
          <div className="rounded-lg border border-line bg-panel2 p-3">
            <div className="text-muted">Members</div>
            <div className="text-ink font-medium mt-0.5 inline-flex items-center gap-1">
              <Users size={12} /> {room.memberCount} / {room.maxMembers}
            </div>
          </div>
          <div className="rounded-lg border border-line bg-panel2 p-3">
            <div className="text-muted">Competitions</div>
            <div className="text-ink font-medium mt-0.5 capitalize">
              {room.competitionType === "both" ? "Daily & Weekly" : room.competitionType}
            </div>
          </div>
          <div className="rounded-lg border border-line bg-panel2 p-3">
            <div className="text-muted">Timezone</div>
            <div className="text-ink font-medium mt-0.5">{room.timezone}</div>
          </div>
        </div>

        {room.isMember ? (
          <Link to={`/rooms/${room.id}`} className="btn-primary w-full py-2.5">
            Open room <ArrowRight size={14} />
          </Link>
        ) : !user ? (
          <div className="space-y-2.5">
            <Link to="/login" state={{ from: returnPath }} className="btn-primary w-full py-2.5">
              Log in to join <ArrowRight size={14} />
            </Link>
            <Link to="/register" state={{ from: returnPath }} className="btn-ghost w-full py-2.5">
              Create an account
            </Link>
          </div>
        ) : room.isFull ? (
          <div className="rounded-xl border border-warning/30 bg-yellow/30 text-ink font-medium text-sm p-3 text-center">
            This room has reached its maximum capacity.
          </div>
        ) : (
          <button onClick={doJoin} disabled={busy} className="btn-primary w-full py-2.5">
            {busy ? <Loader2 size={14} className="animate-spin" /> : null} Join room
          </button>
        )}
      </div>
    </main>
  );
}
