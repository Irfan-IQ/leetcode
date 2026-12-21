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
          <span className="pill bg-yellow text-ink">
            <Medal size={12} /> {contest.badge}
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-accent/10 p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-accent">Rating</div>
          <div className="font-display text-xl font-bold text-ink mt-1">
            {contest.rating !== null ? <CountUp value={Math.round(contest.rating)} /> : "—"}
          </div>
        </div>
        <div className="rounded-xl bg-sky/25 p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-ink/70">Attended</div>
          <div className="font-display text-xl font-bold text-ink mt-1 tabular-nums">
            {contest.attended !== null ? contest.attended.toString() : "—"}
          </div>
        </div>
        <div className="rounded-xl bg-bg-secondary p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted">Global Rank</div>
          <div className="font-display text-lg font-bold text-ink mt-1 font-mono">
            {contest.globalRanking !== null ? `#${contest.globalRanking.toLocaleString()}` : "—"}
          </div>
        </div>
        <div className="rounded-xl bg-lime/35 p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-ink/70">Top</div>
          <div className="font-display text-lg font-bold text-ink mt-1 font-mono">
            {contest.topPercentage !== null ? `${contest.topPercentage.toFixed(2)}%` : "—"}
          </div>
        </div>
      </div>
    </div>
  );
}
