import { motion, useReducedMotion } from "framer-motion";
import { Stats } from "@/lib/types";
import { CountUp, EASE_OBSIDIAN } from "./Motion";

export function DifficultyChart({ stats }: { stats: Stats | null }) {
  const reduced = useReducedMotion();

  if (!stats) {
    return (
      <div className="card h-full flex flex-col justify-center">
        <span className="card-title mb-2">Difficulty</span>
        <p className="text-muted text-sm">Stats unavailable.</p>
      </div>
    );
  }

  const rows = [
    { name: "Easy", solved: stats.solved.easy, total: stats.totals.easy, color: "#1DA868", track: "bg-lime/25" },
    { name: "Medium", solved: stats.solved.medium, total: stats.totals.medium, color: "#F5A623", track: "bg-yellow/30" },
    { name: "Hard", solved: stats.solved.hard, total: stats.totals.hard, color: "#FF795C", track: "bg-coral/20" },
  ];

  const overallPct = stats.totals.total > 0 ? (stats.solved.all / stats.totals.total) * 100 : 0;

  return (
    <div className="card h-full flex flex-col justify-between">
      <div className="flex items-end justify-between mb-6">
        <div>
          <span className="card-title">Difficulty</span>
          <div className="stat-value mt-1.5">
            <CountUp value={stats.solved.all} />
          </div>
          <div className="text-muted text-xs mt-0.5">solved across all levels</div>
        </div>
        {stats.totals.total > 0 && (
          <span className="pill bg-accent/12 text-accent font-mono">
            {overallPct.toFixed(1)}%
          </span>
        )}
      </div>

      <div className="space-y-4">
        {rows.map((r, i) => {
          const pct = r.total ? (r.solved / r.total) * 100 : 0;
          return (
            <div key={r.name}>
              <div className="flex items-center justify-between text-sm mb-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: r.color }} />
                  <span className="text-ink font-semibold">{r.name}</span>
                </div>
                <div className="text-muted tabular-nums font-mono text-xs">
                  <span className="text-ink font-bold text-sm">
                    {r.solved.toLocaleString()}
                  </span>
                  <span className="text-subtle"> / {r.total.toLocaleString()}</span>
                </div>
              </div>
              <div className={`relative h-3 rounded-full overflow-hidden ${r.track}`}>
                <motion.div
                  initial={{ width: reduced ? `${pct}%` : 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.75, delay: 0.1 + i * 0.08, ease: EASE_OBSIDIAN }}
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{ background: r.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
