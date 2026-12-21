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
          <Award size={14} /> No badges yet.
        </p>
      </div>
    );
  }
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h2 className="card-title">Badges</h2>
        <span className="text-muted text-sm">{badges.length}</span>
      </div>
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
        {badges.map((b) => {
          const url = iconUrl(b.icon);
          return (
            <div key={b.id} title={b.hoverText || b.displayName || b.name} className="flex flex-col items-center gap-1">
              {url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={url} alt={b.name} className="w-12 h-12 object-contain" />
              ) : (
                <div className="w-12 h-12 rounded-md bg-panel2 border border-line flex items-center justify-center text-muted">
                  <Award size={20} />
                </div>
              )}
              <span className="text-[10px] text-muted text-center leading-tight line-clamp-2">
                {b.displayName || b.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
