"use client";
import Link from "next/link";
import { ArrowRight, Users, LineChart, Trophy, ShieldCheck, Zap, BarChart3, type LucideIcon } from "lucide-react";
import { useAuth } from "@/lib/authContext";

export default function LandingPage() {
  const { user, loading } = useAuth();
  const primaryHref = loading ? "/" : user ? "/dashboard" : "/register";
  const primaryLabel = loading ? "Loading…" : user ? "Open dashboard" : "Get started — it's free";

  return (
    <main>
      <section className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 md:px-6 pt-20 md:pt-28 pb-16 md:pb-24 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <div className="inline-flex items-center gap-2 pill border border-accent/30 bg-accent/10 text-accent">
              <Zap size={12} /> Now in Phase 3 — Social coding platform
            </div>
            <h1 className="text-white text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.05] mt-5">
              Track every LeetCode submission.{" "}
              <span className="bg-gradient-to-r from-accent to-emerald-400 bg-clip-text text-transparent">
                Together.
              </span>
            </h1>
            <p className="text-muted mt-5 text-lg leading-relaxed max-w-xl">
              SastraCode pulls your public LeetCode data straight from GraphQL, lays it out beautifully, and lets you compare with friends. No scraping, no mocks, no trust-me-bro stats.
            </p>
            <div className="mt-7 flex items-center gap-3 flex-wrap">
              <Link href={primaryHref} className="btn-primary px-5 py-2.5 text-[15px]">
                {primaryLabel} <ArrowRight size={16} />
              </Link>
              <Link href="/users" className="btn-ghost px-4 py-2.5 text-[15px]">
                Explore directory
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-6 text-xs text-muted">
              <Stat n="Real-time" l="LeetCode GraphQL" />
              <div className="h-8 w-px bg-line" />
              <Stat n="Secure" l="Bcrypt + sessions" />
              <div className="h-8 w-px bg-line" />
              <Stat n="Open" l="MIT on GitHub" />
            </div>
          </div>

          <HeroPreview />
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 md:px-6 pb-20">
        <div className="text-center mb-10">
          <div className="text-[11px] uppercase tracking-[0.14em] text-accent font-medium">What you get</div>
          <h2 className="text-white text-2xl md:text-3xl font-semibold tracking-tight mt-1">
            Everything your LeetCode journey needs
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Feature
            icon={LineChart}
            title="Real GraphQL data"
            body="Every stat, heatmap, and ranking comes directly from LeetCode's public GraphQL. Nothing fabricated."
          />
          <Feature
            icon={Users}
            title="Private directory"
            body="Keep a curated list of profiles. Search, sort, sync individually or in bulk."
          />
          <Feature
            icon={ShieldCheck}
            title="Ownership verification"
            body="Prove a profile is yours with a one-time bio token. No passwords, no cookies. Ever."
          />
          <Feature
            icon={BarChart3}
            title="Beautiful analytics"
            body="A year-long heatmap, difficulty breakdowns, acceptance rate, contest rating — in one place."
          />
          <Feature
            icon={Trophy}
            title="XP and levels"
            body="Earn XP, climb Bronze through Master. Daily challenges and matches arriving next."
          />
          <Feature
            icon={Zap}
            title="Built to scale"
            body="Prisma + typed APIs, concurrency-limited syncs, immutable logs. Ready for production."
          />
        </div>
      </section>
    </main>
  );
}

function Stat({ n, l }: { n: string; l: string }) {
  return (
    <div>
      <div className="text-white font-semibold text-sm">{n}</div>
      <div className="text-muted text-[11px]">{l}</div>
    </div>
  );
}

function Feature({ icon: Icon, title, body }: { icon: LucideIcon; title: string; body: string }) {
  return (
    <div className="card hover-lift">
      <div className="w-9 h-9 rounded-md bg-accent/10 text-accent flex items-center justify-center">
        <Icon size={18} />
      </div>
      <h3 className="text-white font-semibold mt-4 tracking-tight">{title}</h3>
      <p className="text-muted text-sm mt-1.5 leading-relaxed">{body}</p>
    </div>
  );
}

function HeroPreview() {
  return (
    <div className="relative">
      <div className="absolute -inset-10 bg-gradient-to-br from-accent/20 via-transparent to-cyan-500/10 blur-3xl -z-10" aria-hidden />
      <div className="card shadow-pop p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent to-emerald-700" />
          <div>
            <div className="text-white font-semibold text-sm">Jane Developer</div>
            <div className="text-muted text-xs">@jane · United States · Rank #12,480</div>
          </div>
          <div className="ml-auto pill bg-accent/15 text-accent">Verified</div>
        </div>
        <div className="grid grid-cols-4 gap-2 mt-5">
          {[
            { k: "Solved", v: "847", t: "text-white" },
            { k: "Easy", v: "321", t: "text-easy" },
            { k: "Med", v: "412", t: "text-medium" },
            { k: "Hard", v: "114", t: "text-hard" },
          ].map((s) => (
            <div key={s.k} className="rounded-md border border-line bg-panel2 p-3">
              <div className={`text-lg font-semibold ${s.t}`}>{s.v}</div>
              <div className="text-[10px] uppercase tracking-wider text-muted">{s.k}</div>
            </div>
          ))}
        </div>
        <div className="mt-5">
          <div className="text-[10px] uppercase tracking-wider text-muted mb-2">Last 52 weeks</div>
          <MiniHeatmap />
        </div>
      </div>
    </div>
  );
}

function MiniHeatmap() {
  const cells = Array.from({ length: 52 * 7 }, (_, i) => {
    const seed = Math.sin(i * 12.9898) * 43758.5453;
    const r = seed - Math.floor(seed);
    if (r < 0.55) return 0;
    if (r < 0.75) return 1;
    if (r < 0.9) return 2;
    return 3;
  });
  const color = ["#15181f", "#0c5a3f", "#10b981", "#34d399"];
  const weeks: number[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return (
    <div className="flex gap-[2px]">
      {weeks.map((w, wi) => (
        <div key={wi} className="flex flex-col gap-[2px]">
          {w.map((c, ci) => (
            <div key={ci} className="w-[6px] h-[6px] rounded-[1.5px]" style={{ background: color[c] }} />
          ))}
        </div>
      ))}
    </div>
  );
}
