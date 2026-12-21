"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AlertCircle, ExternalLink, Link2, Loader2, RefreshCw, Trophy, Target } from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/lib/authContext";
import { usersApi } from "@/lib/usersApi";
import { DashboardPayload } from "@/lib/types";
import { ProfileCard } from "@/components/ProfileCard";
import { StatsGrid } from "@/components/StatsGrid";
import { DifficultyChart } from "@/components/DifficultyChart";
import { Heatmap } from "@/components/Heatmap";
import { RecentList } from "@/components/RecentList";

export default function DashboardPage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { user, leetcodeConnection, refresh } = useAuth();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const load = useCallback(async () => {
    if (!leetcodeConnection?.leetcodeUserId) return;
    setLoadError(null);
    try {
      const d = await usersApi.dashboard(leetcodeConnection.leetcodeUserId);
      setData(d);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "load failed");
    }
  }, [leetcodeConnection?.leetcodeUserId]);

  useEffect(() => {
    load();
  }, [load]);

  async function sync() {
    if (!leetcodeConnection?.leetcodeUserId) return;
    setSyncing(true);
    try {
      await usersApi.sync(leetcodeConnection.leetcodeUserId);
      await refresh();
      await load();
    } finally {
      setSyncing(false);
    }
  }

  if (!leetcodeConnection) {
    return (
      <main className="max-w-6xl mx-auto p-4 md:p-6">
        <div className="card text-center py-14">
          <Link2 size={32} className="mx-auto text-accent" />
          <h2 className="text-white text-xl font-semibold mt-3">Connect your LeetCode profile</h2>
          <p className="text-muted text-sm mt-1 max-w-md mx-auto">
            Connect a public LeetCode profile to unlock your personal dashboard, daily challenges and matches.
          </p>
          <Link href="/onboarding/connect" className="btn-primary mt-5 inline-flex">
            Connect LeetCode <ExternalLink size={14} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">
      <header className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-white text-xl font-semibold">Welcome, {user?.displayName}</h1>
          <p className="text-muted text-sm">
            Connected to{" "}
            <Link href={`/users/${leetcodeConnection.leetcodeUserId}`} className="text-accent">
              @{leetcodeConnection.username}
            </Link>
            {leetcodeConnection.verified ? (
              <span className="ml-2 pill bg-accent/15 text-accent">Verified</span>
            ) : (
              <span className="ml-2 pill bg-amber-500/15 text-amber-400">Unverified</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={sync} disabled={syncing} className="btn-ghost">
            {syncing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />} Sync
          </button>
          <Link href="/settings" className="btn-ghost">Settings</Link>
        </div>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard icon={Trophy} label="XP" value={user?.xp.toLocaleString() ?? "0"} sub={user?.level ?? ""} />
        <MetricCard icon={Target} label="Rating" value={user?.rating.toString() ?? "0"} sub="Competitive" />
        <MetricCard icon={Trophy} label="Current streak" value={`${user?.streakCurrent ?? 0} days`} sub={`Best ${user?.streakLongest ?? 0}`} />
        <MetricCard icon={Trophy} label="Matches" value="0" sub="Coming in 3D" />
      </div>

      {loadError ? (
        <div className="card text-red-400 text-sm flex items-center gap-2">
          <AlertCircle size={16} /> {loadError}
        </div>
      ) : !data ? (
        <div className="card animate-pulse h-48" />
      ) : (
        <>
          <ProfileCard profile={data.profile} />
          <StatsGrid stats={data.stats} contest={data.contest} calendar={data.calendar} />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2"><Heatmap calendar={data.calendar} /></div>
            <DifficultyChart stats={data.stats} />
          </div>
          <RecentList items={data.recent} />
        </>
      )}
    </main>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <span className="card-title">{label}</span>
        <Icon size={16} className="text-muted" />
      </div>
      <div className="stat-value mt-2">{value}</div>
      <div className="text-muted text-xs mt-1">{sub}</div>
    </div>
  );
}
