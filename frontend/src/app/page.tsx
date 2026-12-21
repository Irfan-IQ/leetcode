import { headers } from "next/headers";
import { RefreshCw } from "lucide-react";
import { DashboardPayload } from "@/lib/types";
import { ProfileCard } from "@/components/ProfileCard";
import { StatsGrid } from "@/components/StatsGrid";
import { DifficultyChart } from "@/components/DifficultyChart";
import { Heatmap } from "@/components/Heatmap";
import { RecentList } from "@/components/RecentList";
import { ContestCard } from "@/components/ContestCard";
import { BadgesCard } from "@/components/BadgesCard";

export const dynamic = "force-dynamic";

async function loadDashboard(username?: string): Promise<DashboardPayload | { error: string }> {
  const backend = process.env.BACKEND_URL || "http://localhost:4000";
  const path = username ? `/api/dashboard/${encodeURIComponent(username)}` : "/api/dashboard";
  try {
    const res = await fetch(`${backend}${path}`, { cache: "no-store" });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return { error: body.error || `Backend returned ${res.status}` };
    }
    return (await res.json()) as DashboardPayload;
  } catch (err) {
    return { error: err instanceof Error ? err.message : "backend unreachable" };
  }
}

export default async function Page({
  searchParams,
}: {
  searchParams: { user?: string };
}) {
  const username = searchParams.user || process.env.NEXT_PUBLIC_DEFAULT_USERNAME;
  const data = await loadDashboard(username);
  headers(); // mark dynamic

  if ("error" in data) {
    return (
      <main className="max-w-6xl mx-auto p-6">
        <div className="card">
          <h1 className="text-xl text-white font-semibold">Personal dashboard unavailable</h1>
          <p className="text-muted mt-2">{data.error}</p>
          <p className="text-muted mt-2 text-sm">
            Set <code>LEETCODE_USERNAME</code> on the backend or pass <code>?user=&lt;username&gt;</code>.
            Or head to <a href="/users" className="text-accent">the directory</a> to manage multiple profiles.
          </p>
        </div>
      </main>
    );
  }

  const fetched = new Date(data.fetchedAt);
  return (
    <main className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-white text-xl font-semibold">LeetCode Analytics</h1>
        <div className="text-muted text-xs inline-flex items-center gap-2">
          <RefreshCw size={12} />
          Last synced {fetched.toLocaleString()}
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
        <div className="text-muted text-xs">
          Unavailable sections: {data.unavailable.join(", ")}
        </div>
      )}
    </main>
  );
}
