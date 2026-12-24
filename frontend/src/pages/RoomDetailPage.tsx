import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Globe,
  Link2,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  RotateCcw,
  Send,
  Settings,
  Trash2,
  Trophy,
  UserMinus,
  Users,
  X,
} from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useAuth } from "@/lib/authContext";
import { useSocket } from "@/lib/socketContext";
import { useToast } from "@/components/Toast";
import {
  roomsApi,
  type LeaderboardEntry,
  type RoomDetailPayload,
  type RoomLeaderboard,
} from "@/lib/roomsApi";

type Tab = "daily" | "weekly" | "overall" | "members" | "history" | "settings";

export function RoomDetailPage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket();
  const toast = useToast();

  const [data, setData] = useState<RoomDetailPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("daily");
  const [syncing, setSyncing] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const [inviteUsername, setInviteUsername] = useState("");
  const [inviting, setInviting] = useState(false);
  const [joining, setJoining] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [transferTarget, setTransferTarget] = useState<{ userId: string; username: string; displayName: string } | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setError(null);
    try {
      const payload = await roomsApi.detail(id);
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load room");
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!data) return;
    if (tab === "daily" && data.room.competitionType === "weekly") setTab("weekly");
    if (tab === "weekly" && data.room.competitionType === "daily") setTab("daily");
  }, [data, tab]);

  // Real-time room updates via Socket.IO
  useEffect(() => {
    if (!socket || !id) return;
    const joinRoom = () => socket.emit("room:join", id);
    joinRoom();
    const onUpdate = () => load();
    const onDeleted = () => {
      toast.error("This room was deleted");
      navigate("/rooms");
    };
    socket.on("connect", joinRoom);
    socket.on("room:updated", onUpdate);
    socket.on("room:deleted", onDeleted);
    return () => {
      socket.emit("room:leave", id);
      socket.off("connect", joinRoom);
      socket.off("room:updated", onUpdate);
      socket.off("room:deleted", onDeleted);
    };
  }, [socket, id, load, navigate, toast]);

  async function doSync() {
    setSyncing(true);
    try {
      const res = await roomsApi.sync(id);
      await load();
      toast.success(`Synced ${res.synced}/${res.total} members`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sync failed");
    } finally {
      setSyncing(false);
    }
  }

  async function doInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteUsername.trim()) return;
    setInviting(true);
    try {
      await roomsApi.invite(id, inviteUsername.trim());
      toast.success(`Invitation sent to @${inviteUsername.trim()}`);
      setInviteUsername("");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invite failed");
    } finally {
      setInviting(false);
    }
  }

  async function doLeave() {
    try {
      await roomsApi.leave(id);
      toast.success("Left room");
      navigate("/rooms");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not leave room");
    }
  }

  async function doDelete() {
    try {
      await roomsApi.remove(id);
      toast.success("Room deleted");
      navigate("/rooms");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete room");
    }
  }

  async function doRemoveMember(userId: string, username: string) {
    try {
      await roomsApi.removeMember(id, userId);
      toast.success(`Removed @${username}`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove member");
    }
  }

  async function doJoinPublic() {
    if (!data) return;
    setJoining(true);
    try {
      await roomsApi.joinByInvite(data.room.inviteCode);
      toast.success(`Joined ${data.room.name}`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not join room");
    } finally {
      setJoining(false);
    }
  }

  async function doRevokeInvite(inviteId: string) {
    try {
      await roomsApi.revokeInvitation(id, inviteId);
      toast.success("Invitation revoked");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to revoke invitation");
    }
  }

  async function doTransferOwnership() {
    if (!transferTarget) return;
    try {
      await roomsApi.transferOwnership(id, transferTarget.userId);
      toast.success(`Transferred ownership to @${transferTarget.username}`);
      setTransferTarget(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to transfer ownership");
    }
  }

  if (error) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="card space-y-3">
          <div className="text-danger flex items-center gap-2 font-medium">
            <AlertCircle size={18} /> {error}
          </div>
          <Link to="/rooms" className="btn-ghost inline-flex">
            <ArrowLeft size={14} /> Back to Rooms
          </Link>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-4">
        <div className="card animate-pulse h-36" />
        <div className="card animate-pulse h-72" />
      </main>
    );
  }

  const { room, members, leaderboards, history, pendingInvitations } = data;
  const isAdmin = room.myRole === "owner" || room.myRole === "admin";
  const isOwner = room.myRole === "owner";
  const inviteUrl = `${window.location.origin}/rooms/join/${room.inviteCode}`;

  function copyText(text: string, type: "link" | "code") {
    navigator.clipboard.writeText(text);
    if (type === "link") {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
      toast.success("Invite link copied");
    } else {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
      toast.success("Room code copied");
    }
  }

  const tabs: Array<{ id: Tab; label: string }> = [
    ...(room.competitionType !== "weekly" ? [{ id: "daily" as Tab, label: "Daily" }] : []),
    ...(room.competitionType !== "daily" ? [{ id: "weekly" as Tab, label: "Weekly" }] : []),
    { id: "overall", label: "Overall" },
    { id: "members", label: `Members (${members.length})` },
    { id: "history", label: "History" },
    ...(isAdmin ? [{ id: "settings" as Tab, label: "Settings" }] : []),
  ];

  return (
    <main className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <Link to="/rooms" className="text-muted hover:text-ink text-sm inline-flex items-center gap-1">
          <ArrowLeft size={14} /> Rooms
        </Link>
        <div className="flex items-center gap-2">
          {room.myRole ? (
            <button onClick={doSync} disabled={syncing} className="btn-ghost">
              {syncing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />} Sync members
            </button>
          ) : room.visibility === "public" ? (
            <button onClick={doJoinPublic} disabled={joining} className="btn-primary">
              {joining ? <Loader2 size={14} className="animate-spin" /> : null} Join room
            </button>
          ) : null}
          {!isOwner && room.myRole && (
            <button onClick={doLeave} className="btn-danger">
              <LogOut size={14} /> Leave
            </button>
          )}
        </div>
      </div>

      {/* Room Header & Shareable Invite Link */}
      <div className="card space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-ink text-2xl font-semibold tracking-tight">{room.name}</h1>
              <span className="pill bg-panel2 border border-line text-muted">
                {room.visibility === "private" ? <Lock size={10} /> : <Globe size={10} />}
                {room.visibility}
              </span>
              <span className="pill bg-accent/10 text-accent">{room.timezone}</span>
            </div>
            {room.description && <p className="text-muted text-sm">{room.description}</p>}
            <div className="text-xs text-muted inline-flex items-center gap-3 pt-0.5">
              <span className="inline-flex items-center gap-1">
                <Users size={12} /> {members.length} / {room.maxMembers} members
              </span>
              <span>Owner: {room.owner?.displayName ?? "—"}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 pt-1">
          <div className="lg:col-span-2 flex items-center gap-2 rounded-lg border border-line bg-panel2 px-3 py-2">
            <Link2 size={14} className="text-accent shrink-0" />
            <code className="text-xs text-ink/80 truncate flex-1 font-mono">{inviteUrl}</code>
            <button onClick={() => copyText(inviteUrl, "link")} className="btn-ghost px-2.5 py-1 text-xs shrink-0">
              {copiedLink ? <Check size={12} className="text-accent" /> : <Copy size={12} />}
              {copiedLink ? "Copied" : "Copy link"}
            </button>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-lg border border-line bg-panel2 px-3 py-2">
            <span className="text-xs text-muted">Room code</span>
            <div className="flex items-center gap-2">
              <code className="text-sm font-mono font-semibold text-ink tracking-widest">{room.code}</code>
              <button onClick={() => copyText(room.code, "code")} className="btn-ghost px-2 py-1 text-xs">
                {copiedCode ? <Check size={12} className="text-accent" /> : <Copy size={12} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-line overflow-x-auto pb-px">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`relative px-4 py-2.5 text-sm whitespace-nowrap transition-colors ${
              tab === t.id ? "text-ink font-medium" : "text-muted hover:text-ink"
            }`}
          >
            {t.label}
            {tab === t.id && (
              <motion.span
                layoutId="room-tab-underline"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="absolute inset-x-0 bottom-0 h-[2px] bg-accent rounded-full"
              />
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "daily" && <LeaderboardTable board={leaderboards.daily} currentUserId={user?.id} />}
      {tab === "weekly" && <LeaderboardTable board={leaderboards.weekly} currentUserId={user?.id} />}
      {tab === "overall" && <LeaderboardTable board={leaderboards.overall} currentUserId={user?.id} isOverall />}

      {tab === "members" && (
        <div className="space-y-4">
          {isAdmin && (
            <form onSubmit={doInvite} className="card flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex-1">
                <div className="text-ink text-sm font-medium">Invite by SastraCode username</div>
                <div className="text-muted text-xs">Send a direct invitation straight to another user.</div>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  className="input flex-1 sm:w-48 min-w-0"
                  value={inviteUsername}
                  onChange={(e) => setInviteUsername(e.target.value)}
                  placeholder="username"
                />
                <button type="submit" disabled={inviting || !inviteUsername.trim()} className="btn-primary shrink-0">
                  {inviting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Invite
                </button>
              </div>
            </form>
          )}

          <div className="card divide-y divide-hairline p-0 overflow-hidden">
            {members.map((m) => (
              <div key={m.userId} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-semibold shrink-0">
                    {m.displayName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link to={`/u/${m.username}`} className="text-ink text-sm font-medium hover:text-accent truncate">
                        {m.displayName}
                      </Link>
                      <span className="pill bg-panel2 border border-line text-muted capitalize text-[10px]">{m.role}</span>
                    </div>
                    <div className="text-muted text-xs truncate">
                      @{m.username}
                      {m.leetcodeUsername ? ` · LC: @${m.leetcodeUsername}` : " · No LeetCode linked"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right text-xs hidden sm:block">
                    <div className="text-ink font-medium">{m.dailyWins}D · {m.weeklyWins}W wins</div>
                  </div>
                  {isOwner && m.userId !== user?.id && (
                    <button
                      onClick={() => setTransferTarget({ userId: m.userId, username: m.username, displayName: m.displayName })}
                      className="btn-ghost px-2 py-1.5"
                      title="Transfer ownership"
                    >
                      <Crown size={14} />
                    </button>
                  )}
                  {isAdmin && m.role !== "owner" && m.userId !== user?.id && (isOwner || m.role !== "admin") && (
                    <button
                      onClick={() => doRemoveMember(m.userId, m.username)}
                      className="btn-ghost px-2 py-1.5 hover:text-danger hover:border-danger/35"
                      title="Remove member"
                    >
                      <UserMinus size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {pendingInvitations.length > 0 && (
            <div className="card space-y-2">
              <div className="card-title">Pending outgoing invitations</div>
              {pendingInvitations.map((p) => (
                <div key={p.id} className="text-sm text-ink/80 flex items-center justify-between py-1 gap-2">
                  <span>@{p.invitee?.username ?? "unknown"}</span>
                  <div className="flex items-center gap-2">
                    <span className="pill bg-yellow/45 text-ink">Pending</span>
                    <button
                      onClick={() => doRevokeInvite(p.id)}
                      className="btn-ghost px-2 py-1 text-xs"
                      title="Revoke invitation"
                    >
                      <X size={12} /> Revoke
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "history" && (
        <div className="space-y-3">
          {history.length === 0 ? (
            <div className="card text-center py-12 text-muted text-sm">
              No finalized competitions yet. Winners are saved automatically at the end of each day and week.
            </div>
          ) : (
            history.map((h) => (
              <div key={h.id} className="card space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Trophy size={14} className="text-gold" />
                    <span className="text-ink font-semibold text-sm capitalize">{h.type}</span>
                    <span className="text-muted text-xs font-mono">{h.periodKey}</span>
                  </div>
                  <span className="text-xs text-muted">{h.timezone}</span>
                </div>
                {h.winners.length > 0 ? (
                  <div className="text-sm text-ink">
                    Winner{h.winners.length > 1 ? "s" : ""}:{" "}
                    <span className="text-accent font-medium">
                      {h.winners.map((w) => `${w.displayName} (${w.solvedCount})`).join(", ")}
                    </span>
                    {h.runnerUp && (
                      <span className="text-muted text-xs ml-3">
                        Runner-up: {h.runnerUp.displayName} ({h.runnerUp.solvedCount})
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-muted">No qualifying solves recorded in this period.</div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === "settings" && isAdmin && (
        <RoomSettingsTab
          room={room}
          isOwner={isOwner}
          onSaved={load}
          onDeleteRequest={() => setConfirmDelete(true)}
        />
      )}

      {confirmDelete && (
        <ConfirmDialog
          title={`Delete "${room.name}"?`}
          message="This permanently removes the room, its members, invitations, and competition history."
          onCancel={() => setConfirmDelete(false)}
          onConfirm={doDelete}
        />
      )}

      {transferTarget && (
        <ConfirmDialog
          title={`Transfer ownership to ${transferTarget.displayName}?`}
          message={`@${transferTarget.username} will become the owner of "${room.name}". You will remain an admin.`}
          confirmLabel="Transfer"
          onCancel={() => setTransferTarget(null)}
          onConfirm={doTransferOwnership}
        />
      )}
    </main>
  );
}

function formatCountdown(endsAt: string | null): string | null {
  if (!endsAt) return null;
  const diffMs = new Date(endsAt).getTime() - Date.now();
  if (diffMs <= 0) return "Period ended";
  const totalMins = Math.floor(diffMs / 60_000);
  if (totalMins < 1) return "Ending soon";
  const days = Math.floor(totalMins / 1440);
  const hours = Math.floor((totalMins % 1440) / 60);
  const mins = totalMins % 60;
  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${mins}m left`;
  return `${mins}m left`;
}

function PeriodCountdown({ endsAt }: { endsAt: string | null }) {
  const [label, setLabel] = useState(() => formatCountdown(endsAt));

  useEffect(() => {
    setLabel(formatCountdown(endsAt));
    if (!endsAt) return;
    const id = window.setInterval(() => setLabel(formatCountdown(endsAt)), 30_000);
    return () => window.clearInterval(id);
  }, [endsAt]);

  if (!label) return null;
  return <span className="pill bg-accent/12 text-accent font-mono text-[10px]">{label}</span>;
}

function LeaderboardTable({
  board,
  currentUserId,
  isOverall = false,
}: {
  board: RoomLeaderboard;
  currentUserId?: string;
  isOverall?: boolean;
}) {
  const leaderSolved = board.entries[0]?.solvedCount ?? 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-muted flex-wrap gap-2">
        <span className="inline-flex items-center gap-2 flex-wrap">
          <span>
            Period: <span className="text-ink/80 font-mono">{board.periodKey}</span> ({board.timezone})
          </span>
          <PeriodCountdown endsAt={board.endsAt} />
        </span>
        <span>Ranked by unique accepted problems · ties break by Hard &gt; Medium &gt; earlier solve</span>
      </div>

      <div className="card p-0 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-[11px] uppercase tracking-wider text-muted text-left">
              <th className="px-4 py-3 w-14">Rank</th>
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3 text-right">Solved</th>
              <th className="px-4 py-3 text-right hidden sm:table-cell">E / M / H</th>
              {isOverall && <th className="px-4 py-3 text-right hidden md:table-cell">Wins</th>}
              <th className="px-4 py-3 text-right">Gap</th>
              <th className="px-4 py-3 text-right hidden md:table-cell">Sync</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {board.entries.map((e) => (
              <LeaderboardRow
                key={e.userId}
                entry={e}
                leaderSolved={leaderSolved}
                isMe={e.userId === currentUserId}
                isOverall={isOverall}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function LeaderboardRow({
  entry,
  leaderSolved,
  isMe,
  isOverall,
}: {
  entry: LeaderboardEntry;
  leaderSolved: number;
  isMe: boolean;
  isOverall: boolean;
}) {
  const rankBadge =
    entry.rank === 1 ? (
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-yellow text-ink text-xs font-bold shadow-sm">
        1
      </span>
    ) : entry.rank === 2 ? (
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-sky/50 text-ink text-xs font-bold">
        2
      </span>
    ) : entry.rank === 3 ? (
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-pink/55 text-ink text-xs font-bold">
        3
      </span>
    ) : (
      <span className="text-muted text-xs font-mono font-semibold pl-2">{entry.rank}</span>
    );

  const gap = entry.solvedCount - leaderSolved;

  return (
    <tr className={isMe ? "bg-accent/[0.06]" : "hover:bg-bg-secondary/60"}>
      <td className="px-4 py-3">{rankBadge}</td>
      <td className="px-4 py-3">
        <Link to={`/u/${entry.username}`} className="text-ink font-semibold hover:text-accent">
          {entry.displayName}
        </Link>
        <div className="text-muted text-xs font-mono flex items-center gap-1.5 flex-wrap">
          <span>@{entry.username}</span>
          <span>
            {entry.leetcodeUsername ? `· LC @${entry.leetcodeUsername}` : "· unlinked"}
          </span>
          {entry.leetcodeVerified && (
            <span className="pill bg-lime/55 text-ink text-[10px] py-0">Verified</span>
          )}
        </div>
      </td>
      <td className="px-4 py-3 text-right font-display font-bold text-ink tabular-nums">{entry.solvedCount}</td>
      <td className="px-4 py-3 text-right text-xs tabular-nums hidden sm:table-cell">
        <span className="text-easy">{entry.easyCount}</span>
        <span className="text-subtle"> / </span>
        <span className="text-medium">{entry.mediumCount}</span>
        <span className="text-subtle"> / </span>
        <span className="text-hard">{entry.hardCount}</span>
      </td>
      {isOverall && (
        <td className="px-4 py-3 text-right text-xs text-ink/80 hidden md:table-cell">
          {entry.dailyWins}D · {entry.weeklyWins}W
        </td>
      )}
      <td className="px-4 py-3 text-right text-xs font-mono text-muted tabular-nums">
        {gap === 0 ? "—" : gap}
      </td>
      <td className="px-4 py-3 text-right hidden md:table-cell">
        <span
          className={`pill text-[10px] ${
            entry.dataComplete
              ? "bg-lime/55 text-ink"
              : entry.dataStatus === "unlinked"
                ? "bg-bg-secondary text-muted"
                : "bg-yellow/45 text-ink"
          }`}
        >
          {formatSyncLabel(entry)}
        </span>
      </td>
    </tr>
  );
}

function formatSyncLabel(entry: LeaderboardEntry): string {
  if (entry.dataStatus === "unlinked") return "No LC";
  if (entry.dataComplete || entry.dataStatus === "verified") return "Synced";
  if (entry.dataStatus === "stale") return "Stale";
  if (entry.dataStatus === "never_synced") return "Pending";
  if (entry.dataStatus === "partial") return "Partial";
  return entry.dataStatus;
}

const SETTINGS_TIMEZONES = [
  "UTC",
  "Asia/Kolkata",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Singapore",
  "Asia/Tokyo",
];

function RoomSettingsTab({
  room,
  isOwner,
  onSaved,
  onDeleteRequest,
}: {
  room: RoomDetailPayload["room"];
  isOwner: boolean;
  onSaved: () => void;
  onDeleteRequest: () => void;
}) {
  const toast = useToast();
  const [name, setName] = useState(room.name);
  const [description, setDescription] = useState(room.description);
  const [visibility, setVisibility] = useState(room.visibility);
  const [maxMembers, setMaxMembers] = useState(room.maxMembers);
  const [competitionType, setCompetitionType] = useState(room.competitionType);
  const [timezone, setTimezone] = useState(room.timezone);
  const [allowLateJoin, setAllowLateJoin] = useState(room.allowLateJoin);
  const [allowHistoricalScoring, setAllowHistoricalScoring] = useState(room.allowHistoricalScoring);
  const [saving, setSaving] = useState(false);
  const [rotating, setRotating] = useState(false);

  const tzOptions = SETTINGS_TIMEZONES.includes(timezone) ? SETTINGS_TIMEZONES : [timezone, ...SETTINGS_TIMEZONES];

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await roomsApi.update(room.id, {
        name,
        description,
        visibility,
        maxMembers: Number(maxMembers),
        competitionType,
        timezone,
        allowLateJoin,
        allowHistoricalScoring,
      });
      toast.success("Room settings saved");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  async function rotateInviteLink() {
    setRotating(true);
    try {
      await roomsApi.rotateInvite(room.id);
      toast.success("Invite link rotated. Old link no longer works.");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to rotate invite link");
    } finally {
      setRotating(false);
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <form onSubmit={save} className="card space-y-4">
        <div className="flex items-center gap-2 text-ink font-semibold">
          <Settings size={16} /> Room settings
        </div>
        <div>
          <label className="label">Room name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={80} />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea className="input min-h-[72px]" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={400} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Visibility</label>
            <select className="input" value={visibility} onChange={(e) => setVisibility(e.target.value as "public" | "private")}>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </div>
          <div>
            <label className="label">Competitions</label>
            <select className="input" value={competitionType} onChange={(e) => setCompetitionType(e.target.value as "daily" | "weekly" | "both")}>
              <option value="both">Daily &amp; Weekly</option>
              <option value="daily">Daily only</option>
              <option value="weekly">Weekly only</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Max members</label>
            <input className="input" type="number" min={2} max={200} value={maxMembers} onChange={(e) => setMaxMembers(Number(e.target.value))} />
          </div>
          <div>
            <label className="label">Timezone</label>
            <select className="input" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
              {tzOptions.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="flex items-start gap-2.5 rounded-md border border-line bg-panel2 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={allowLateJoin}
              onChange={(e) => setAllowLateJoin(e.target.checked)}
              className="mt-0.5 accent-accent"
            />
            <div>
              <div className="text-ink text-xs font-medium">Allow late join</div>
              <div className="text-muted text-[11px]">Members can join mid-period.</div>
            </div>
          </label>
          <label className="flex items-start gap-2.5 rounded-md border border-line bg-panel2 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={allowHistoricalScoring}
              onChange={(e) => setAllowHistoricalScoring(e.target.checked)}
              className="mt-0.5 accent-accent"
            />
            <div>
              <div className="text-ink text-xs font-medium">Count prior solves</div>
              <div className="text-muted text-[11px]">Include solves before joining.</div>
            </div>
          </label>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Loader2 size={14} className="animate-spin" /> : null} Save changes
          </button>
        </div>
      </form>

      <div className="card flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="text-ink font-medium text-sm">Rotate invite link</div>
          <div className="text-muted text-xs">Invalidate the current share link and generate a new one.</div>
        </div>
        <button onClick={rotateInviteLink} disabled={rotating} className="btn-ghost">
          {rotating ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />} Rotate link
        </button>
      </div>

      {isOwner && (
        <div className="card border-danger/30 flex items-center justify-between gap-4">
          <div>
            <div className="text-ink font-medium text-sm">Delete room</div>
            <div className="text-muted text-xs">Permanently removes this room and all history.</div>
          </div>
          <button onClick={onDeleteRequest} className="btn-danger">
            <Trash2 size={14} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}
