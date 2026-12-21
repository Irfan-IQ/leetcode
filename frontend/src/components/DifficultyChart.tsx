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
    { name: "Easy", solved: stats.solved.easy, total: stats.totals.easy, color: "#55D68B" },
    { name: "Medium", solved: stats.solved.medium, total: stats.totals.medium, color: "#F5BD62" },
    { name: "Hard", solved: stats.solved.hard, total: stats.totals.hard, color: "#FF626E" },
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
          <div className="text-right">
            <div className="text-subtle text-xs font-mono">
              of {stats.totals.total.toLocaleString()}
            </div>
            <div className="text-accent text-sm font-semibold font-mono">
              {overallPct.toFixed(1)}%
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {rows.map((r, i) => {
          const pct = r.total ? (r.solved / r.total) * 100 : 0;
          return (
            <div key={r.name}>
              <div className="flex items-center justify-between text-sm mb-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ background: r.color }} />
                  <span className="text-ink font-medium">{r.name}</span>
                </div>
                <div className="text-muted tabular-nums font-mono text-xs">
                  <span className="text-ink font-semibold text-sm">
                    {r.solved.toLocaleString()}
                  </span>
                  <span className="text-subtle"> / {r.total.toLocaleString()}</span>
                  <span className="ml-2 text-muted">{pct.toFixed(1)}%</span>
                </div>
              </div>
              <div className="relative h-2 rounded-full bg-bg-secondary border border-hairline overflow-hidden">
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
