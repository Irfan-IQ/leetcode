import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Copy,
  Globe,
  Loader2,
  Lock,
  Plus,
  Swords,
  Users,
  X,
} from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { PageHeader, SectionTitle } from "@/components/PageHeader";
import { CreateRoomModal } from "@/components/CreateRoomModal";
import { useToast } from "@/components/Toast";
import { useSocket } from "@/lib/socketContext";
import {
  roomsApi,
  type RoomInvitationItem,
  type RoomSummary,
} from "@/lib/roomsApi";

export function RoomsPage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const navigate = useNavigate();
  const toast = useToast();
  const { socket } = useSocket();

  const [owned, setOwned] = useState<RoomSummary[]>([]);
  const [joined, setJoined] = useState<RoomSummary[]>([]);
  const [discover, setDiscover] = useState<RoomSummary[]>([]);
  const [invitations, setInvitations] = useState<RoomInvitationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await roomsApi.list();
      setOwned(data.owned);
      setJoined(data.joined);
      setDiscover(data.discover);
      setInvitations(data.invitations);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load rooms");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!socket) return;
    const onInvited = () => {
      toast.success("You received a new room invitation");
      load();
    };
    socket.on("room:invited", onInvited);
    return () => {
      socket.off("room:invited", onInvited);
    };
  }, [socket, load, toast]);

  async function doJoinByCode(e: React.FormEvent) {
    e.preventDefault();
    if (!joinCode.trim()) return;
    setJoining(true);
    try {
      const res = await roomsApi.joinByCode(joinCode.trim());
      toast.success(res.alreadyMember ? "Already in this room" : "Joined room");
      navigate(`/rooms/${res.roomId}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid room code");
    } finally {
      setJoining(false);
    }
  }

  async function respond(inviteId: string, action: "accept" | "decline") {
    try {
      const res = await roomsApi.respondInvitation(inviteId, action);
      if (action === "accept" && res.roomId) {
        toast.success("Invitation accepted");
        navigate(`/rooms/${res.roomId}`);
      } else {
        toast.success("Invitation declined");
        load();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to respond");
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-8">
      <PageHeader
        eyebrow="Competitions"
        title="Rooms"
        subtitle="Create a room, share the invite link with friends, and compete on daily and weekly problem counts."
        actions={
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus size={14} /> Create room
          </button>
        }
      />

      <form onSubmit={doJoinByCode} className="card flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex-1">
          <div className="text-ink text-sm font-medium">Join with a room code</div>
          <div className="text-muted text-xs">Have a 6-character code from a friend? Enter it here.</div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <input
            className="input flex-1 sm:w-40 min-w-0 font-mono uppercase tracking-widest"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="ABC123"
            maxLength={10}
          />
          <button type="submit" disabled={joining || joinCode.trim().length < 4} className="btn-ghost shrink-0">
            {joining ? <Loader2 size={14} className="animate-spin" /> : null} Join
          </button>
        </div>
      </form>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card animate-pulse h-40" />
          ))}
        </div>
      ) : (
        <>
          {invitations.length > 0 && (
            <section className="space-y-3">
              <SectionTitle>Pending invitations</SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {invitations.map((inv) => (
                  <div key={inv.id} className="card flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-ink font-semibold truncate">{inv.roomName}</div>
                      <div className="text-muted text-xs mt-0.5">
                        Invited by {inv.inviter?.displayName ?? "a member"} · Code{" "}
                        <span className="font-mono text-ink/80">{inv.roomCode}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={() => respond(inv.id, "accept")} className="btn-primary px-3 py-1.5 text-xs">
                        <Check size={13} /> Accept
                      </button>
                      <button onClick={() => respond(inv.id, "decline")} className="btn-ghost px-2.5 py-1.5 text-xs">
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-3">
            <SectionTitle>Your rooms</SectionTitle>
            {owned.length === 0 && joined.length === 0 ? (
              <div className="card text-center py-12">
                <div className="w-12 h-12 mx-auto rounded-xl bg-accent/10 text-accent flex items-center justify-center">
                  <Swords size={22} />
                </div>
                <h3 className="text-ink font-semibold mt-4">No rooms yet</h3>
                <p className="text-muted text-sm mt-1 max-w-sm mx-auto">
                  Create your first room and send the invite link to friends to start competing.
                </p>
                <button onClick={() => setShowCreate(true)} className="btn-primary mt-5">
                  <Plus size={14} /> Create room
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...owned, ...joined].map((r) => (
                  <RoomCard key={r.id} room={r} />
                ))}
              </div>
            )}
          </section>

          {discover.length > 0 && (
            <section className="space-y-3">
              <SectionTitle>Public rooms</SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {discover.map((r) => (
                  <RoomCard key={r.id} room={r} isDiscover />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {showCreate && (
        <CreateRoomModal
          onClose={() => setShowCreate(false)}
          onCreated={(room) => {
            setShowCreate(false);
            navigate(`/rooms/${room.id}`);
          }}
        />
      )}
    </main>
  );
}

const ROOM_ACCENTS = [
  "border-t-accent",
  "border-t-coral",
  "border-t-sky",
  "border-t-lime",
  "border-t-yellow",
  "border-t-pink",
];

function roomAccent(id: string): string {
  let sum = 0;
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i);
  return ROOM_ACCENTS[sum % ROOM_ACCENTS.length];
}

function RoomCard({ room, isDiscover = false }: { room: RoomSummary; isDiscover?: boolean }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const shareUrl = `${window.location.origin}/rooms/join/${room.inviteCode}`;

  function copyLink(e: React.MouseEvent) {
    e.preventDefault();
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast.success("Invite link copied");
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className={`card hover-lift flex flex-col justify-between gap-4 border-t-4 ${roomAccent(room.id)}`}>
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/rooms/${room.id}`} className="font-display text-ink text-lg font-bold hover:text-accent transition-colors truncate">
            {room.name}
          </Link>
          <span className="pill bg-bg-secondary text-ink/75 shrink-0">
            {room.visibility === "private" ? <Lock size={10} /> : <Globe size={10} />}
            {room.myRole === "owner" ? "Owner" : room.visibility}
          </span>
        </div>
        {room.description && <p className="text-muted text-xs line-clamp-2">{room.description}</p>}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-muted font-medium">
          <span className="inline-flex items-center gap-1">
            <Users size={12} /> {room.memberCount ?? 0} / {room.maxMembers}
          </span>
          <span className="font-mono text-ink font-semibold bg-bg-secondary px-2 py-0.5 rounded-md">{room.code}</span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={isDiscover ? `/rooms/join/${room.inviteCode}` : `/rooms/${room.id}`}
            className="flex-1 btn-ghost py-1.5 text-xs"
          >
            {isDiscover ? "View & join" : "Open room"} <ArrowRight size={12} />
          </Link>
          {!isDiscover && (
            <button onClick={copyLink} className="btn-ghost px-2.5 py-1.5" title="Copy invite link">
              {copied ? <Check size={13} className="text-accent" /> : <Copy size={13} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
