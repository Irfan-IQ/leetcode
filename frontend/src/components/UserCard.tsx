"use client";
import Link from "next/link";
import { RefreshCw, Trash2, AlertCircle, CheckCircle2, Loader2, MoreVertical, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { DirectoryUser, usersApi } from "@/lib/usersApi";
import { useToast } from "./Toast";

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
      <span className="pill bg-red-500/15 text-red-400" title={user.syncError ?? undefined}>
        <AlertCircle size={10} /> Error
      </span>
    ) : user.syncStatus === "pending" ? (
      <span className="pill bg-amber-500/15 text-amber-400"><Loader2 size={10} className="animate-spin" /> Syncing</span>
    ) : (
      <span className="pill bg-accent/10 text-accent"><CheckCircle2 size={10} /> Synced</span>
    );

  return (
    <div className="card hover-lift group">
      <div className="flex items-center gap-3">
        {user.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatar} alt={user.username} className="w-12 h-12 rounded-xl object-cover border border-line" />
        ) : (
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent/20 to-cyan-500/10 border border-line flex items-center justify-center text-accent font-semibold">
            {user.username.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Link href={`/users/${user.id}`} className="text-white font-semibold truncate hover:text-accent transition-colors">
              {user.realName || user.username}
            </Link>
            {statusBadge}
          </div>
          <div className="text-muted text-xs truncate">
            @{user.username}
            {user.country ? ` · ${user.country}` : ""}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2">
        <Metric label="Solved" value={s ? s.totalSolved.toLocaleString() : "—"} tone="text-white" />
        <Metric label="Easy" value={s ? s.easySolved.toString() : "—"} tone="text-easy" />
        <Metric label="Med" value={s ? s.mediumSolved.toString() : "—"} tone="text-medium" />
        <Metric label="Hard" value={s ? s.hardSolved.toString() : "—"} tone="text-hard" />
      </div>

      <div className="mt-4 flex items-center justify-between text-[11px] text-muted">
        <span>Rank {user.ranking !== null ? `#${user.ranking.toLocaleString()}` : "—"}</span>
        <span>Synced {timeAgo(user.lastSyncedAt)}</span>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Link
          href={`/users/${user.id}`}
          className="flex-1 inline-flex items-center justify-center gap-1 rounded-md bg-panel2 border border-line hover:border-accent hover:text-accent text-slate-200 px-3 py-1.5 text-sm transition"
        >
          View <ArrowUpRight size={12} />
        </Link>
        <button onClick={doSync} disabled={syncing} className="btn-ghost px-2.5" title="Sync">
          <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
        </button>
        <button
          onClick={() => onRemoveRequest(user)}
          className="btn-ghost px-2.5 hover:text-red-400 hover:border-red-500/40"
          aria-label="Remove"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div>
      <div className={`text-base font-semibold tabular-nums ${tone}`}>{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-subtle">{label}</div>
    </div>
  );
}
