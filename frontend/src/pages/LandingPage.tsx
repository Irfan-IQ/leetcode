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
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { EASE_OBSIDIAN, RevealOnScroll } from "@/components/Motion";

export function LandingPage() {
  const { user, loading } = useAuth();
  const primaryHref = loading ? "/" : user ? "/dashboard" : "/register";
  const primaryLabel = loading ? "Loading…" : user ? "Open dashboard" : "Start your journey";

  return (
    <main className="overflow-x-clip">
      {/* Playful Bright Hero */}
      <section className="relative pt-14 md:pt-24 pb-16 md:pb-24">
        <div className="absolute inset-0 bg-play-dots mask-radial-fade pointer-events-none" />

        {/* Subtle decorative shapes */}
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          className="hidden lg:block absolute top-16 left-[6%] w-10 h-10 rounded-full bg-yellow border-2 border-ink/10 pointer-events-none"
        />
        <motion.div
          animate={{ y: [0, 9, 0], rotate: [12, 20, 12] }}
          transition={{ duration: 6.2, repeat: Infinity, ease: "easeInOut" }}
          className="hidden lg:block absolute bottom-16 left-[44%] w-8 h-8 rounded-xl bg-pink border-2 border-ink/10 pointer-events-none"
        />

        <div className="relative max-w-6xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_OBSIDIAN }}
              className="inline-flex items-center gap-2 rounded-full bg-lime/70 border border-ink/10 px-3.5 py-1.5 text-xs font-semibold text-ink"
            >
              <Sparkles size={13} className="text-ink" />
              Your coding journey, your playground
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: EASE_OBSIDIAN }}
              className="font-display text-5xl sm:text-6xl lg:text-[4rem] font-bold text-ink tracking-tight leading-[1.03]"
            >
              Code.{" "}
              <span className="inline-block px-2 -mx-1 rounded-2xl bg-sky/45">Connect.</span>{" "}
              <span className="text-accent">Level Up.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.14, ease: EASE_OBSIDIAN }}
              className="text-muted text-base sm:text-lg leading-relaxed max-w-lg"
            >
              Your space to track progress, challenge yourself and grow alongside developers. Connect LeetCode, build streaks, and compete in rooms with friends.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.22, ease: EASE_OBSIDIAN }}
              className="flex items-center gap-3 flex-wrap pt-1"
            >
              <Link to={primaryHref} className="btn-primary px-6 py-3 text-[15px]">
                {primaryLabel} <ArrowRight size={16} />
              </Link>
              <Link to="/users" className="btn-ghost px-5 py-3 text-[15px]">
                Explore the community
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 24, delay: 0.16 }}
            className="lg:col-span-6"
          >
            <HeroPlayground />
          </motion.div>
        </div>
      </section>

      {/* Colorful Feature Showcase */}
      <section className="max-w-6xl mx-auto px-4 md:px-6 py-16">
        <RevealOnScroll className="max-w-2xl mb-10">
          <span className="pill bg-accent/12 text-accent">Everything inside</span>
          <h2 className="font-display text-ink text-3xl sm:text-4xl font-bold tracking-tight mt-3">
            Built to make consistency fun.
          </h2>
          <p className="text-muted text-sm sm:text-base mt-2">
            Colorful tracking, friendly competition, and real stats synced from your public LeetCode profile.
          </p>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: Swords,
              title: "Interactive rooms",
              body: "Spin up public or private rooms, share one invite link or 6-character code, and compete daily and weekly.",
              bg: "bg-accent/10",
              iconBg: "bg-accent text-white",
            },
            {
              icon: LineChart,
              title: "Live LeetCode stats",
              body: "Solved counts, difficulty splits, acceptance rates, and rankings updated straight from your public profile.",
              bg: "bg-sky/20",
              iconBg: "bg-sky text-ink",
            },
            {
              icon: Flame,
              title: "Streaks & heatmaps",
              body: "Watch your year-long heatmap fill up with every accepted submission and keep your streak alive.",
              bg: "bg-coral/15",
              iconBg: "bg-coral text-white",
            },
            {
              icon: Users,
              title: "Developer community",
              body: "Discover classmates and peers in the directory, search by handle, and view everyone's coding progress.",
              bg: "bg-lime/25",
              iconBg: "bg-lime text-ink",
            },
            {
              icon: Trophy,
              title: "Contests & badges",
              body: "Keep track of contest rating, global rank, contests attended, and earned LeetCode badges.",
              bg: "bg-yellow/25",
              iconBg: "bg-yellow text-ink",
            },
            {
              icon: BarChart3,
              title: "Auto-syncing",
              body: "Your stats refresh on a schedule and whenever you click Sync — no manual spreadsheets.",
              bg: "bg-pink/25",
              iconBg: "bg-pink text-ink",
            },
          ].map((f, i) => (
            <RevealOnScroll key={f.title} delay={i * 0.05}>
              <FeatureCard {...f} />
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Rooms Callout Banner */}
      <section className="max-w-6xl mx-auto px-4 md:px-6 py-10">
        <RevealOnScroll>
          <div className="rounded-[26px] bg-accent text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative overflow-hidden shadow-[0_6px_0_0_#5539D8]">
            <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-yellow/90 pointer-events-none" />
            <div className="absolute -bottom-14 left-10 w-36 h-36 rounded-full bg-pink/60 pointer-events-none" />

            <div className="relative lg:col-span-7 space-y-4">
              <span className="pill bg-white/20 text-white">Rooms &amp; Leaderboards</span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                Better with friends on the board.
              </h2>
              <p className="text-white/85 text-sm sm:text-base leading-relaxed max-w-xl">
                Create a room in seconds, pick daily or weekly competitions, and send your invite link. Unique accepted problems are counted automatically.
              </p>
              <div className="pt-2 flex items-center gap-3 flex-wrap">
                <Link
                  to={user ? "/rooms" : "/register"}
                  className="inline-flex items-center gap-2 rounded-xl bg-lime text-ink font-bold px-5 py-3 text-sm shadow-[0_3px_0_0_rgba(37,35,52,0.22)] hover:-translate-y-0.5 transition-all"
                >
                  Create a room <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            <div className="relative lg:col-span-5">
              <div className="rounded-2xl bg-white text-ink p-5 space-y-3 shadow-pop">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-hairline">
                  <span className="font-display font-bold">Daily Board</span>
                  <span className="pill bg-bg-secondary text-muted">Sample</span>
                </div>
                {[
                  { rank: "1", name: "Top solver", score: "7", bg: "bg-yellow" },
                  { rank: "2", name: "Runner-up", score: "6", bg: "bg-sky/50" },
                  { rank: "3", name: "Third place", score: "5", bg: "bg-pink/50" },
                ].map((r) => (
                  <div
                    key={r.rank}
                    className="flex items-center justify-between rounded-xl bg-bg-secondary px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-7 h-7 rounded-full text-xs font-bold text-ink flex items-center justify-center ${r.bg}`}
                      >
                        {r.rank}
                      </span>
                      <span className="font-semibold text-sm">{r.name}</span>
                    </div>
                    <span className="font-display font-bold text-lg tabular-nums">{r.score}</span>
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
  bg,
  iconBg,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  bg: string;
  iconBg: string;
}) {
  return (
    <div className={`card hover-lift h-full flex flex-col border-ink/10 ${bg}`}>
      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm ${iconBg}`}>
        <Icon size={20} />
      </div>
      <h3 className="font-display text-ink font-bold text-lg mt-5 tracking-tight">{title}</h3>
      <p className="text-ink/75 text-sm mt-2 leading-relaxed">{body}</p>
    </div>
  );
}

function HeroPlayground() {
  return (
    <div className="relative pt-4 pb-6">
      {/* Main white preview card */}
      <div className="relative card p-6 sm:p-7 space-y-5 border-2 border-ink/10 shadow-[0_8px_0_0_rgba(37,35,52,0.06),0_24px_48px_-20px_rgba(37,35,52,0.18)]">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-accent text-white flex items-center justify-center font-display font-bold text-lg">
            A
          </div>
          <div>
            <div className="font-display text-ink font-bold text-base">Developer Playground</div>
            <div className="text-muted text-xs font-mono">@sample_dev · Rank #12,480</div>
          </div>
          <span className="ml-auto pill bg-yellow text-ink">Sample</span>
        </div>

        <div className="grid grid-cols-4 gap-2.5">
          {[
            { k: "Solved", v: "847", bg: "bg-bg-secondary" },
            { k: "Easy", v: "321", bg: "bg-lime/40" },
            { k: "Med", v: "412", bg: "bg-yellow/45" },
            { k: "Hard", v: "114", bg: "bg-coral/30" },
          ].map((s) => (
            <div key={s.k} className={`rounded-xl p-3 text-center ${s.bg}`}>
              <div className="font-display text-lg sm:text-xl font-bold text-ink tabular-nums">
                {s.v}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-ink/70 font-semibold mt-0.5">
                {s.k}
              </div>
            </div>
          ))}
        </div>

        <MiniHeatmap />
      </div>

      {/* Floating playful chips */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="hidden sm:flex absolute -top-2 -right-3 items-center gap-2 rounded-2xl bg-coral text-white px-4 py-2 text-xs font-bold shadow-[0_4px_0_0_#D85A3F]"
      >
        <Flame size={14} /> 14-day streak
      </motion.div>
      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
        className="hidden sm:flex absolute -bottom-1 -left-4 items-center gap-2 rounded-2xl bg-sky text-ink px-4 py-2 text-xs font-bold shadow-[0_4px_0_0_rgba(37,35,52,0.12)]"
      >
        <Trophy size={14} /> Daily leader
      </motion.div>
    </div>
  );
}

function MiniHeatmap() {
  const cells = Array.from({ length: 34 * 7 }, (_, i) => {
    const seed = Math.sin(i * 12.9898) * 43758.5453;
    const r = seed - Math.floor(seed);
    if (r < 0.5) return 0;
    if (r < 0.74) return 1;
    if (r < 0.9) return 2;
    return 3;
  });
  const color = ["#F6F4EC", "#D9F5A6", "#B9ED55", "#7357F6"];
  const weeks: number[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return (
    <div className="flex gap-[3px] overflow-hidden">
      {weeks.map((w, wi) => (
        <div key={wi} className="flex flex-col gap-[3px]">
          {w.map((c, ci) => (
            <div
              key={ci}
              className="w-[8px] h-[8px] rounded-[2.5px]"
              style={{ background: color[c] }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
