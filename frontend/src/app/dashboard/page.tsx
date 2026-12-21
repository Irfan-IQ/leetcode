"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AlertCircle, ArrowUpRight, BadgeCheck, Flame, Link2, Loader2, RefreshCw, ShieldAlert, Target, Trophy, type LucideIcon } from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/lib/authContext";
import { usersApi } from "@/lib/usersApi";
import { DashboardPayload } from "@/lib/types";
import { ProfileCard } from "@/components/ProfileCard";
import { StatsGrid } from "@/components/StatsGrid";
import { DifficultyChart } from "@/components/DifficultyChart";
import { Heatmap } from "@/components/Heatmap";
import { RecentList } from "@/components/RecentList";
import { PageHeader, SectionTitle } from "@/components/PageHeader";
import { useToast } from "@/components/Toast";

export default function DashboardPage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { user, leetcodeConnection, refresh } = useAuth();
  const toast = useToast();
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
      toast.success("Synced");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "sync failed");
    } finally {
      setSyncing(false);
    }
  }

  if (!leetcodeConnection) return <ConnectCTA />;

  return (
    <main className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <PageHeader
        eyebrow={`Welcome, ${user?.displayName}`}
        title="Your dashboard"
        subtitle={
          <>
            Connected to{" "}
            <Link href={`/users/${leetcodeConnection.leetcodeUserId}`} className="text-accent hover:underline">
              @{leetcodeConnection.username}
            </Link>{" "}
            {leetcodeConnection.verified ? (
              <span className="pill bg-accent/15 text-accent ml-1 align-middle"><BadgeCheck size={10} /> Verified</span>
            ) : (
              <span className="pill bg-amber-500/15 text-amber-400 ml-1 align-middle"><ShieldAlert size={10} /> Unverified</span>
            )}
          </>
        }
        actions={
          <>
            <button onClick={sync} disabled={syncing} className="btn-ghost">
              {syncing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />} Sync
            </button>
            <Link href={`/users/${leetcodeConnection.leetcodeUserId}`} className="btn-ghost">
              Open profile <ArrowUpRight size={12} />
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <PlatformMetric icon={Trophy} label="Level" value={user?.level ?? "Bronze"} tone="text-gold" />
        <PlatformMetric icon={Target} label="XP" value={user?.xp.toLocaleString() ?? "0"} sub="total" />
        <PlatformMetric icon={Trophy} label="Rating" value={user?.rating.toString() ?? "1200"} sub="competitive" />
        <PlatformMetric icon={Flame} label="Streak" value={`${user?.streakCurrent ?? 0}`} sub={`best ${user?.streakLongest ?? 0} days`} tone="text-orange-400" />
      </div>

      {loadError ? (
        <div className="card text-red-400 text-sm flex items-center gap-2">
          <AlertCircle size={16} /> {loadError}
        </div>
      ) : !data ? (
        <div className="space-y-4">
          <div className="card animate-pulse h-28" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="card animate-pulse h-24" />)}
          </div>
          <div className="grid lg:grid-cols-3 gap-6"><div className="lg:col-span-2 card animate-pulse h-56" /><div className="card animate-pulse h-56" /></div>
        </div>
      ) : (
        <>
          <ProfileCard profile={data.profile} />
          <div>
            <SectionTitle aside={<span>Pulled from LeetCode GraphQL</span>}>LeetCode statistics</SectionTitle>
            <StatsGrid stats={data.stats} contest={data.contest} calendar={data.calendar} />
          </div>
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

function PlatformMetric({
  icon: Icon,
  label,
  value,
  sub,
  tone = "text-white",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  tone?: string;
}) {
  return (
    <div className="card hover-lift">
      <div className="flex items-center justify-between">
        <span className="card-title">{label}</span>
        <Icon size={14} className="text-muted" />
      </div>
      <div className={`text-2xl font-semibold mt-2 tracking-tight ${tone}`}>{value}</div>
      {sub && <div className="text-muted text-xs mt-1">{sub}</div>}
    </div>
  );
}

function ConnectCTA() {
  return (
    <main className="max-w-3xl mx-auto px-4 md:px-6 py-16">
      <div className="card text-center py-14 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-[300px] h-[300px] rounded-full bg-accent/10 blur-3xl" aria-hidden />
        <div className="w-14 h-14 mx-auto rounded-2xl bg-accent/10 text-accent flex items-center justify-center">
          <Link2 size={26} />
        </div>
        <h2 className="text-white text-2xl font-semibold mt-5 tracking-tight">Connect your LeetCode profile</h2>
        <p className="text-muted text-sm mt-2 max-w-md mx-auto">
          Unlock your personal dashboard, heatmap, and difficulty analytics by linking a public LeetCode profile.
        </p>
        <Link href="/onboarding/connect" className="btn-primary mt-6 inline-flex">
          Connect LeetCode <ArrowUpRight size={14} />
        </Link>
      </div>
    </main>
  );
}
