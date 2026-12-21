"use client";
import { Stats } from "@/lib/types";

export function DifficultyChart({ stats }: { stats: Stats | null }) {
  if (!stats) {
    return <div className="card"><p className="text-muted text-sm">Stats unavailable.</p></div>;
  }

  const rows = [
    { name: "Easy", solved: stats.solved.easy, total: stats.totals.easy, color: "#22c55e", bg: "bg-easy/15" },
    { name: "Medium", solved: stats.solved.medium, total: stats.totals.medium, color: "#f59e0b", bg: "bg-medium/15" },
    { name: "Hard", solved: stats.solved.hard, total: stats.totals.hard, color: "#ef4444", bg: "bg-hard/15" },
  ];

  const maxTotal = Math.max(...rows.map((r) => r.total), 1);

  return (
    <div className="card">
      <div className="flex items-end justify-between mb-5">
        <div>
          <span className="card-title">Difficulty</span>
          <div className="stat-value mt-1">{stats.solved.all.toLocaleString()}</div>
          <div className="text-muted text-xs">solved across all difficulties</div>
        </div>
        {stats.totals.total > 0 && (
          <div className="text-right">
            <div className="text-muted text-xs">of {stats.totals.total.toLocaleString()}</div>
            <div className="text-slate-300 text-sm font-semibold">
              {((stats.solved.all / stats.totals.total) * 100).toFixed(1)}%
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {rows.map((r) => {
          const pct = r.total ? (r.solved / r.total) * 100 : 0;
          const scale = r.total / maxTotal; // width-share so Easy/Medium/Hard bars feel proportional
          return (
            <div key={r.name}>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: r.color }} />
                  <span className="text-white font-medium">{r.name}</span>
                </div>
                <div className="text-muted tabular-nums">
                  <span className="text-white font-semibold">{r.solved.toLocaleString()}</span>
                  <span className="text-subtle"> / {r.total.toLocaleString()}</span>
                  <span className="ml-2 text-xs">{pct.toFixed(1)}%</span>
                </div>
              </div>
              <div className="relative h-2 rounded-full bg-panel2 overflow-hidden" style={{ width: `${Math.max(scale * 100, 30)}%` }}>
                <div className="absolute inset-y-0 left-0 rounded-full transition-all" style={{ width: `${pct}%`, background: r.color }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
