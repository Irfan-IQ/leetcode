import { Link } from "react-router-dom";
import { RefreshCw, Trash2, AlertCircle, CheckCircle2, Loader2, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { DirectoryUser, usersApi } from "@/lib/usersApi";
import { useToast } from "./Toast";

const AVATAR_TONES = [
  "bg-accent text-white",
  "bg-coral text-white",
  "bg-sky text-ink",
  "bg-yellow text-ink",
  "bg-pink text-ink",
  "bg-lime text-ink",
];

function toneFor(username: string): string {
  let sum = 0;
  for (let i = 0; i < username.length; i++) sum += username.charCodeAt(i);
  return AVATAR_TONES[sum % AVATAR_TONES.length];
}

function timeAgo(iso: string | null): string {
  if (!iso) return "never";
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function UserCard({
  user,
  onChange,
  onRemoveRequest,
}: {
  user: DirectoryUser;
  onChange: () => void;
  onRemoveRequest: (u: DirectoryUser) => void;
}) {
  const [syncing, setSyncing] = useState(false);
  const toast = useToast();

  async function doSync() {
    setSyncing(true);
    try {
      const res = await usersApi.sync(user.id);
      if (!res.ok) toast.error(res.error || "Sync failed");
      else toast.success(`Synced @${user.username}`);
      onChange();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "sync failed");
    } finally {
      setSyncing(false);
    }
  }

  const s = user.statistics;
  const statusBadge =
    user.syncStatus === "error" ? (
      <span className="pill bg-danger/12 text-danger" title={user.syncError ?? undefined}>
        <AlertCircle size={10} /> Error
      </span>
    ) : user.syncStatus === "pending" ? (
      <span className="pill bg-yellow/45 text-ink">
        <Loader2 size={10} className="animate-spin" /> Syncing
      </span>
    ) : (
      <span className="pill bg-lime/55 text-ink">
        <CheckCircle2 size={10} /> Synced
      </span>
    );

  return (
    <div className="card hover-lift group flex flex-col justify-between gap-4">
      <div className="flex items-center gap-3.5">
        {user.avatar ? (
          <img
            src={user.avatar}
            alt={user.username}
            className="w-12 h-12 rounded-2xl object-cover border-2 border-line shrink-0"
          />
        ) : (
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center font-display font-bold text-lg shrink-0 ${toneFor(user.username)}`}
          >
            {user.username.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Link
              to={`/users/${user.id}`}
              className="font-display text-ink font-bold truncate hover:text-accent transition-colors"
            >
              {user.realName || user.username}
            </Link>
            {statusBadge}
          </div>
          <div className="text-muted text-xs truncate font-mono mt-0.5">
            @{user.username}
            {user.country ? ` · ${user.country}` : ""}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 rounded-2xl bg-bg-secondary p-3">
        <Metric label="Solved" value={s ? s.totalSolved.toLocaleString() : "—"} tone="text-ink" />
        <Metric label="Easy" value={s ? s.easySolved.toString() : "—"} tone="text-easy" />
        <Metric label="Med" value={s ? s.mediumSolved.toString() : "—"} tone="text-medium" />
        <Metric label="Hard" value={s ? s.hardSolved.toString() : "—"} tone="text-hard" />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-[11px] text-muted font-mono">
          <span>Rank {user.ranking !== null ? `#${user.ranking.toLocaleString()}` : "—"}</span>
          <span>Synced {timeAgo(user.lastSyncedAt)}</span>
        </div>

        <div className="flex items-center gap-2">
          <Link to={`/users/${user.id}`} className="flex-1 btn-ghost py-1.5 text-xs">
            View profile <ArrowUpRight size={12} />
          </Link>
          <button onClick={doSync} disabled={syncing} className="btn-ghost px-2.5 py-1.5" title="Sync">
            <RefreshCw size={13} className={syncing ? "animate-spin text-accent" : ""} />
          </button>
          <button
            onClick={() => onRemoveRequest(user)}
            className="btn-ghost px-2.5 py-1.5 hover:text-danger hover:border-danger/35"
            aria-label="Remove"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div>
      <div className={`font-display text-base font-bold tabular-nums ${tone}`}>{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted font-semibold">{label}</div>
    </div>
  );
}
