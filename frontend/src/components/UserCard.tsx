"use client";
import Link from "next/link";
import { RefreshCw, Trash2, ExternalLink, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";
import { DirectoryUser, usersApi } from "@/lib/usersApi";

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
  const [error, setError] = useState<string | null>(null);

  async function doSync() {
    setSyncing(true);
    setError(null);
    try {
      const res = await usersApi.sync(user.id);
      if (!res.ok) setError(res.error || "sync failed");
      onChange();
    } catch (e) {
      setError(e instanceof Error ? e.message : "sync failed");
    } finally {
      setSyncing(false);
    }
  }

  const s = user.statistics;
  const statusIcon =
    user.syncStatus === "error" ? (
      <AlertCircle size={14} className="text-red-400" />
    ) : user.syncStatus === "pending" ? (
      <Loader2 size={14} className="text-amber-400 animate-spin" />
    ) : (
      <CheckCircle2 size={14} className="text-green-400" />
    );

  return (
    <div className="card flex flex-col gap-4">
      <div className="flex items-center gap-4">
        {user.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatar} alt={user.username} className="w-14 h-14 rounded-xl object-cover border border-line" />
        ) : (
          <div className="w-14 h-14 rounded-xl bg-panel2 border border-line" />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Link href={`/users/${user.id}`} className="text-white font-semibold truncate hover:text-accent">
              {user.realName || user.username}
            </Link>
            {statusIcon}
          </div>
          <div className="text-muted text-sm truncate">
            @{user.username}
            {user.country ? ` · ${user.country}` : ""}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 text-center">
        <Stat label="Solved" value={s ? s.totalSolved.toLocaleString() : "—"} />
        <Stat label="Easy" value={s ? s.easySolved.toString() : "—"} tone="text-easy" />
        <Stat label="Med" value={s ? s.mediumSolved.toString() : "—"} tone="text-medium" />
        <Stat label="Hard" value={s ? s.hardSolved.toString() : "—"} tone="text-hard" />
      </div>

      <div className="flex items-center justify-between text-xs text-muted">
        <span>Rank {user.ranking !== null ? `#${user.ranking.toLocaleString()}` : "—"}</span>
        <span>Synced {timeAgo(user.lastSyncedAt)}</span>
      </div>

      {error && <div className="text-xs text-red-400">{error}</div>}

      <div className="flex items-center gap-2">
        <Link
          href={`/users/${user.id}`}
          className="flex-1 inline-flex items-center justify-center gap-1 rounded-md bg-accent/20 text-accent hover:bg-accent/30 px-3 py-1.5 text-sm font-medium"
        >
          View <ExternalLink size={12} />
        </Link>
        <button
          onClick={doSync}
          disabled={syncing}
          className="inline-flex items-center gap-1 rounded-md bg-panel2 border border-line hover:border-muted px-3 py-1.5 text-sm text-white disabled:opacity-60"
        >
          <RefreshCw size={12} className={syncing ? "animate-spin" : ""} /> Sync
        </button>
        <button
          onClick={() => onRemoveRequest(user)}
          className="inline-flex items-center gap-1 rounded-md bg-red-500/10 text-red-400 hover:bg-red-500/20 px-3 py-1.5 text-sm"
          aria-label="Remove"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value, tone = "text-white" }: { label: string; value: string; tone?: string }) {
  return (
    <div>
      <div className={`text-base font-semibold ${tone}`}>{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-muted">{label}</div>
    </div>
  );
}
