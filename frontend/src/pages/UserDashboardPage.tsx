import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, RefreshCw, Loader2, Trash2, AlertCircle } from "lucide-react";
import type { DashboardPayload } from "@/lib/types";
import { usersApi } from "@/lib/usersApi";
import { ProfileCard } from "@/components/ProfileCard";
import { StatsGrid } from "@/components/StatsGrid";
import { DifficultyChart } from "@/components/DifficultyChart";
import { Heatmap } from "@/components/Heatmap";
import { RecentList } from "@/components/RecentList";
import { ContestCard } from "@/components/ContestCard";
import { BadgesCard } from "@/components/BadgesCard";
import { ConfirmDialog } from "@/components/ConfirmDialog";

export function UserDashboardPage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setError(null);
    try {
      const d = await usersApi.dashboard(id);
      setData(d);
    } catch (e) {
      setError(e instanceof Error ? e.message : "load failed");
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function doSync() {
    setSyncing(true);
    try {
      await usersApi.sync(id);
      await load();
    } finally {
      setSyncing(false);
    }
  }

  async function doRemove() {
    await usersApi.remove(id);
    navigate("/users");
  }

  if (error) {
    return (
      <main className="max-w-6xl mx-auto p-4 md:p-6">
        <div className="card">
          <h1 className="text-xl text-white font-semibold flex items-center gap-2">
            <AlertCircle className="text-red-400" size={18} /> Cannot load dashboard
          </h1>
          <p className="text-muted mt-2">{error}</p>
          <Link to="/users" className="mt-3 inline-block text-accent text-sm">
            Back to directory
          </Link>
        </div>
      </main>
    );
  }

  if (!data) return <DashboardSkeleton />;

  return (
    <main className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">
      <header className="flex items-center justify-between gap-3 flex-wrap">
        <Link to="/users" className="text-muted hover:text-white text-sm inline-flex items-center gap-1">
          <ArrowLeft size={14} /> Directory
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-muted text-xs">
            Last synced {new Date(data.fetchedAt).toLocaleString()}
          </span>
          <button
            onClick={doSync}
            disabled={syncing}
            className="inline-flex items-center gap-1 rounded-md bg-panel border border-line hover:border-muted px-3 py-1.5 text-sm text-white disabled:opacity-60"
          >
            {syncing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />} Sync
          </button>
          <button
            onClick={() => setConfirmRemove(true)}
            className="inline-flex items-center gap-1 rounded-md bg-red-500/10 text-red-400 hover:bg-red-500/20 px-3 py-1.5 text-sm"
          >
            <Trash2 size={14} /> Remove
          </button>
        </div>
      </header>

      <ProfileCard profile={data.profile} />
      <StatsGrid stats={data.stats} contest={data.contest} calendar={data.calendar} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Heatmap calendar={data.calendar} />
        </div>
        <DifficultyChart stats={data.stats} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentList items={data.recent} />
        </div>
        <ContestCard contest={data.contest} />
      </div>

      <BadgesCard badges={data.badges} />

      {data.unavailable.length > 0 && (
        <div className="text-muted text-xs">Unavailable sections: {data.unavailable.join(", ")}</div>
      )}

      {confirmRemove && (
        <ConfirmDialog
          title={`Remove @${data.username}?`}
          message="This removes the profile and all cached data from your directory."
          onCancel={() => setConfirmRemove(false)}
          onConfirm={doRemove}
        />
      )}
    </main>
  );
}

function DashboardSkeleton() {
  return (
    <main className="max-w-6xl mx-auto p-4 md:p-6 space-y-6 animate-pulse">
      <div className="card h-28" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card h-24" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card h-64" />
        <div className="card h-64" />
      </div>
    </main>
  );
}
