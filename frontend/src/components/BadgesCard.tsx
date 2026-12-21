import { Award } from "lucide-react";
import { Badge } from "@/lib/types";

function iconUrl(icon: string | null): string | null {
  if (!icon) return null;
  if (icon.startsWith("http")) return icon;
  if (icon.startsWith("/")) return `https://leetcode.com${icon}`;
  return `https://assets.leetcode.com/static_assets/public/images/badges/${icon}`;
}

export function BadgesCard({ badges }: { badges: Badge[] }) {
  if (!badges || badges.length === 0) {
    return (
      <div className="card">
        <h2 className="card-title mb-2">Badges</h2>
        <p className="text-muted text-sm flex items-center gap-2">
          <Award size={14} className="text-subtle" /> No badges earned yet.
        </p>
      </div>
    );
  }
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="card-title">Badges</h2>
        <span className="pill bg-yellow/40 text-ink font-mono">{badges.length}</span>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-3">
        {badges.map((b) => {
          const url = iconUrl(b.icon);
          return (
            <div
              key={b.id}
              title={b.hoverText || b.displayName || b.name}
              className="rounded-2xl border border-line bg-bg-secondary/70 p-3 flex flex-col items-center gap-2 hover:border-accent/40 hover:-translate-y-0.5 transition-all"
            >
              {url ? (
                <img src={url} alt={b.name} className="w-11 h-11 object-contain" />
              ) : (
                <div className="w-11 h-11 rounded-xl bg-yellow/40 flex items-center justify-center text-ink">
                  <Award size={20} />
                </div>
              )}
              <span className="text-[11px] font-medium text-ink/80 text-center leading-tight line-clamp-2">
                {b.displayName || b.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
