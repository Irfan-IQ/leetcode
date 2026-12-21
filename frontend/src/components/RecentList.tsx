import { ExternalLink } from "lucide-react";
import { RecentSubmission } from "@/lib/types";

const DIFF_CLASS: Record<string, string> = {
  Easy: "bg-lime/45 text-ink",
  Medium: "bg-yellow/55 text-ink",
  Hard: "bg-coral/35 text-ink",
};

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diffMs / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function RecentList({ items }: { items: RecentSubmission[] }) {
  return (
    <div className="card">
      <div className="flex items-end justify-between mb-4">
        <h2 className="card-title">Recent accepted submissions</h2>
        {items.length > 0 && (
          <span className="text-subtle text-xs font-mono">latest {items.length}</span>
        )}
      </div>
      {items.length === 0 ? (
        <p className="text-muted text-sm py-4">No recent submissions recorded yet.</p>
      ) : (
        <ul className="divide-y divide-hairline -mx-2">
          {items.map((s) => (
            <li
              key={s.id}
              className="px-2.5 py-2.5 flex items-center gap-3 hover:bg-bg-secondary rounded-xl transition-colors group"
            >
              <span
                className={`pill w-16 justify-center shrink-0 ${
                  s.difficulty ? DIFF_CLASS[s.difficulty] : "bg-bg-secondary text-muted"
                }`}
              >
                {s.difficulty ?? "?"}
              </span>
              <a
                href={`https://leetcode.com/problems/${s.titleSlug}/`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 text-sm font-medium text-ink group-hover:text-accent truncate inline-flex items-center gap-1.5 transition-colors"
              >
                <span className="truncate">{s.title}</span>
                <ExternalLink size={11} className="text-subtle shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
              <span className="text-muted text-xs font-mono tabular-nums shrink-0">
                {timeAgo(s.submittedAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
