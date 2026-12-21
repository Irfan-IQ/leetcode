import { Medal } from "lucide-react";
import { ContestRanking } from "@/lib/types";
import { CountUp } from "./Motion";

export function ContestCard({ contest }: { contest: ContestRanking | null }) {
  if (!contest || contest.attended === 0 || contest.attended === null) {
    return (
      <div className="card h-full flex flex-col justify-center">
        <h2 className="card-title mb-2">Contest</h2>
        <p className="text-muted text-sm">No contest participation yet.</p>
      </div>
    );
  }
  return (
    <div className="card h-full flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 className="card-title">Contest standing</h2>
        {contest.badge && (
          <span className="pill bg-accent/12 border border-accent/25 text-accent">
            <Medal size={12} /> {contest.badge}
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl bg-bg-secondary/80 border border-hairline p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-subtle">Rating</div>
          <div className="font-display text-xl font-semibold text-accent mt-1">
            {contest.rating !== null ? <CountUp value={Math.round(contest.rating)} /> : "—"}
          </div>
        </div>
        <div className="rounded-xl bg-bg-secondary/80 border border-hairline p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-subtle">Attended</div>
          <div className="font-display text-xl font-semibold text-ink mt-1 tabular-nums">
            {contest.attended !== null ? contest.attended.toString() : "—"}
          </div>
        </div>
        <div className="rounded-xl bg-bg-secondary/80 border border-hairline p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-subtle">Global Rank</div>
          <div className="font-display text-lg font-semibold text-ink mt-1 font-mono">
            {contest.globalRanking !== null ? `#${contest.globalRanking.toLocaleString()}` : "—"}
          </div>
        </div>
        <div className="rounded-xl bg-bg-secondary/80 border border-hairline p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-subtle">Top</div>
          <div className="font-display text-lg font-semibold text-emerald2 mt-1 font-mono">
            {contest.topPercentage !== null ? `${contest.topPercentage.toFixed(2)}%` : "—"}
          </div>
        </div>
      </div>
    </div>
  );
}
