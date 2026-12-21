import { Medal } from "lucide-react";
import { ContestRanking } from "@/lib/types";

export function ContestCard({ contest }: { contest: ContestRanking | null }) {
  if (!contest || contest.attended === 0 || contest.attended === null) {
    return (
      <div className="card">
        <h2 className="card-title mb-2">Contest</h2>
        <p className="text-muted text-sm">No contest participation yet.</p>
      </div>
    );
  }
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <h2 className="card-title">Contest</h2>
        {contest.badge && (
          <span className="pill bg-accent/15 text-accent">
            <Medal size={12} /> {contest.badge}
          </span>
        )}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-4">
        <Stat label="Rating" value={contest.rating !== null ? Math.round(contest.rating).toLocaleString() : "—"} />
        <Stat label="Attended" value={contest.attended !== null ? contest.attended.toString() : "—"} />
        <Stat
          label="Global Rank"
          value={contest.globalRanking !== null ? `#${contest.globalRanking.toLocaleString()}` : "—"}
        />
        <Stat
          label="Top"
          value={contest.topPercentage !== null ? `${contest.topPercentage.toFixed(2)}%` : "—"}
        />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-muted">{label}</div>
      <div className="text-white text-lg font-medium">{value}</div>
    </div>
  );
}
