import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Users,
  LineChart,
  Trophy,
  Swords,
  BarChart3,
  Flame,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { EASE_OBSIDIAN, RevealOnScroll } from "@/components/Motion";

export function LandingPage() {
  const { user, loading } = useAuth();
  const primaryHref = loading ? "/" : user ? "/dashboard" : "/register";
  const primaryLabel = loading ? "Loading…" : user ? "Open dashboard" : "Start competing";

  return (
    <main className="overflow-x-clip">
      {/* Hero Section */}
      <section className="relative pt-16 md:pt-24 pb-20 md:pb-28">
        <div className="absolute inset-0 bg-obsidian-grid mask-radial-fade pointer-events-none" />
        <div
          className="absolute top-[-120px] left-1/2 -translate-x-1/2 w-[720px] h-[380px] rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse, rgba(182,243,107,0.11) 0%, rgba(85,214,139,0.05) 45%, transparent 72%)",
          }}
        />

        <div className="relative max-w-6xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OBSIDIAN }}
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-panel/80 px-3.5 py-1.5 text-xs text-ink/90"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
              Competitive LeetCode platform
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06, ease: EASE_OBSIDIAN }}
              className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold text-ink tracking-tight leading-[1.06]"
            >
              Where developers compete, connect and{" "}
              <span className="text-accent">evolve.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14, ease: EASE_OBSIDIAN }}
              className="text-muted text-base sm:text-lg leading-relaxed max-w-xl"
            >
              Connect your public LeetCode profile, create private or public rooms with friends, and track daily and weekly problem-solving winners in one focused workspace.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.22, ease: EASE_OBSIDIAN }}
              className="flex items-center gap-3 flex-wrap pt-1"
            >
              <Link to={primaryHref} className="btn-primary px-6 py-3 text-[15px] shadow-lime">
                {primaryLabel} <ArrowRight size={16} />
              </Link>
              <Link to="/users" className="btn-ghost px-5 py-3 text-[15px]">
                Explore directory
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.18, ease: EASE_OBSIDIAN }}
            className="lg:col-span-6"
          >
            <HeroShowcase />
          </motion.div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-6xl mx-auto px-4 md:px-6 py-16">
        <RevealOnScroll className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-accent font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            Platform capabilities
          </div>
          <h2 className="font-display text-ink text-3xl sm:text-4xl font-semibold tracking-tight mt-2">
            Built for daily consistency.
          </h2>
          <p className="text-muted text-sm sm:text-base mt-2 leading-relaxed">
            Everything you need to track your own progress and stay accountable with a group.
          </p>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              icon: Swords,
              title: "Competitive rooms",
              body: "Launch public or invite-only rooms with shareable links, 6-character codes, and automatic daily and weekly leaderboards.",
            },
            {
              icon: LineChart,
              title: "Live LeetCode stats",
              body: "Solved counts, difficulty splits, acceptance rates, and rankings synced directly from your public profile.",
            },
            {
              icon: BarChart3,
              title: "Submission heatmap",
              body: "Visualize your coding consistency across the past year alongside your latest accepted submissions.",
            },
            {
              icon: Users,
              title: "Developer directory",
              body: "Track classmates and peers side by side. Search by handle, sort by solved count or rank, and refresh anytime.",
            },
            {
              icon: Trophy,
              title: "Contest standing",
              body: "Follow your contest rating, global rank, contests attended, and earned LeetCode badges in one card.",
            },
            {
              icon: Flame,
              title: "Scheduled syncing",
              body: "Profiles refresh automatically in the background and on demand whenever you hit Sync.",
            },
          ].map((f, i) => (
            <RevealOnScroll key={f.title} delay={i * 0.05}>
              <FeatureCard icon={f.icon} title={f.title} body={f.body} />
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Rooms & Community Spotlight */}
      <section className="max-w-6xl mx-auto px-4 md:px-6 py-12">
        <RevealOnScroll>
          <div className="card-elevated p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden">
            <div className="lg:col-span-7 space-y-4">
              <span className="pill bg-accent/10 border border-accent/20 text-accent">
                Rooms &amp; Invite Links
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
                Start a coding group in seconds.
              </h2>
              <p className="text-muted text-sm sm:text-base leading-relaxed max-w-xl">
                Create a room, configure daily or weekly competitions, and send one invite link to your friends. Unique accepted problems are counted automatically with clear tie-breaking.
              </p>
              <div className="flex items-center gap-3 pt-2 flex-wrap">
                <Link to={user ? "/rooms" : "/register"} className="btn-primary">
                  Create a room <ArrowRight size={15} />
                </Link>
                <Link to="/users" className="btn-ghost">
                  Browse profiles
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-line bg-bg-secondary/90 p-5 space-y-3">
                <div className="flex items-center justify-between text-xs text-muted pb-2 border-b border-hairline">
                  <span className="font-medium text-ink">Room snapshot</span>
                  <span className="font-mono text-accent">Sample</span>
                </div>
                {[
                  { rank: "1", name: "Daily Winner", meta: "Unique solved", score: "7", accent: true },
                  { rank: "2", name: "Runner-up", meta: "Hard tie-breaker", score: "6", accent: false },
                  { rank: "3", name: "Third place", meta: "Synced", score: "5", accent: false },
                ].map((r) => (
                  <div
                    key={r.rank}
                    className={`flex items-center justify-between rounded-lg px-3 py-2.5 border ${
                      r.accent
                        ? "border-accent/25 bg-accent/[0.06]"
                        : "border-hairline bg-panel/60"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center ${
                          r.accent ? "bg-accent text-[#080B0A]" : "bg-elevated text-muted"
                        }`}
                      >
                        {r.rank}
                      </span>
                      <div>
                        <div className="text-ink text-sm font-medium">{r.name}</div>
                        <div className="text-subtle text-[11px]">{r.meta}</div>
                      </div>
                    </div>
                    <span className="font-display text-lg font-semibold text-ink tabular-nums">
                      {r.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </section>
    </main>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  body,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
}) {
  return (
    <div className="card hover-lift h-full flex flex-col">
      <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center">
        <Icon size={18} />
      </div>
      <h3 className="font-display text-ink font-semibold text-base mt-5 tracking-tight">
        {title}
      </h3>
      <p className="text-muted text-sm mt-2 leading-relaxed">{body}</p>
    </div>
  );
}

function HeroShowcase() {
  return (
    <div className="relative">
      <div
        className="absolute -inset-6 rounded-3xl pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 60% 40%, rgba(182,243,107,0.12), transparent 65%)",
        }}
      />
      <div className="relative card-elevated p-6 sm:p-7 space-y-5 shadow-pop">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-accent-grad flex items-center justify-center text-[#080B0A] font-display font-bold text-base shrink-0">
            A
          </div>
          <div className="min-w-0">
            <div className="font-display text-ink font-semibold text-sm truncate">
              Developer Dashboard
            </div>
            <div className="text-muted text-xs font-mono truncate">
              @sample_handle · Rank #12,480
            </div>
          </div>
          <span className="ml-auto pill bg-accent/12 border border-accent/25 text-accent">
            Sample
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2.5">
          {[
            { k: "Solved", v: "847", t: "text-ink" },
            { k: "Easy", v: "321", t: "text-easy" },
            { k: "Med", v: "412", t: "text-medium" },
            { k: "Hard", v: "114", t: "text-hard" },
          ].map((s) => (
            <div
              key={s.k}
              className="rounded-xl border border-line bg-bg-secondary/90 p-3 text-center sm:text-left"
            >
              <div className={`font-display text-lg sm:text-xl font-semibold tabular-nums ${s.t}`}>
                {s.v}
              </div>
              <div className="text-[10px] uppercase tracking-[0.1em] text-muted mt-0.5">
                {s.k}
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="flex items-center justify-between text-[11px] text-muted mb-2.5">
            <span className="uppercase tracking-[0.1em]">Activity preview</span>
            <span className="font-mono text-subtle">52 weeks</span>
          </div>
          <MiniHeatmap />
        </div>
      </div>
    </div>
  );
}

function MiniHeatmap() {
  const cells = Array.from({ length: 42 * 7 }, (_, i) => {
    const seed = Math.sin(i * 12.9898) * 43758.5453;
    const r = seed - Math.floor(seed);
    if (r < 0.52) return 0;
    if (r < 0.74) return 1;
    if (r < 0.9) return 2;
    return 3;
  });
  const color = ["#121A16", "#234a31", "#55D68B", "#B6F36B"];
  const weeks: number[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return (
    <div className="flex gap-[3px] overflow-hidden">
      {weeks.map((w, wi) => (
        <div key={wi} className="flex flex-col gap-[3px]">
          {w.map((c, ci) => (
            <div
              key={ci}
              className="w-[7px] h-[7px] rounded-[2px]"
              style={{ background: color[c] }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
