import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Trophy, Swords, LineChart } from "lucide-react";
import { Logo } from "./Logo";
import { EASE_OBSIDIAN } from "./Motion";

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2">
      {/* Left Playful Showcase */}
      <section className="relative hidden lg:flex flex-col justify-between p-12 border-r border-line overflow-hidden bg-bg-secondary">
        <div className="absolute inset-0 bg-play-dots mask-radial-fade pointer-events-none" />
        <div className="absolute top-16 right-14 w-24 h-24 rounded-full bg-yellow/80 border-2 border-ink/5 pointer-events-none" />
        <div className="absolute bottom-20 right-24 w-16 h-16 rounded-2xl rotate-12 bg-pink/75 border-2 border-ink/5 pointer-events-none" />
        <div className="absolute bottom-10 left-1/2 w-12 h-12 rounded-full bg-sky/70 border-2 border-ink/5 pointer-events-none" />

        <Link to="/" className="relative flex items-center gap-2.5 w-fit group">
          <Logo size={30} className="transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-105" />
          <span className="font-display text-ink font-bold tracking-tight text-xl">
            SastraCode
          </span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OBSIDIAN }}
          className="relative space-y-6 max-w-md"
        >
          <h2 className="font-display text-ink text-4xl font-bold tracking-tight leading-[1.08]">
            Your coding journey,{" "}
            <span className="inline-block px-2 -mx-1 rounded-2xl bg-lime/80">
              your playground.
            </span>
          </h2>
          <p className="text-muted text-sm leading-relaxed">
            Sync your public LeetCode profile, follow friends, and run daily and weekly coding competitions inside rooms.
          </p>
          <ul className="space-y-3.5 pt-2">
            {[
              {
                icon: LineChart,
                title: "Live LeetCode stats",
                body: "Solved counts, heatmaps, contests, and badges in one place.",
                bg: "bg-sky text-ink",
              },
              {
                icon: Swords,
                title: "Rooms with invite links",
                body: "Create public or private rooms and invite friends in one click.",
                bg: "bg-accent text-white",
              },
              {
                icon: Trophy,
                title: "Daily & weekly winners",
                body: "Automatic leaderboards powered by accepted submissions.",
                bg: "bg-coral text-white",
              },
            ].map((p) => (
              <li key={p.title} className="flex items-start gap-3.5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${p.bg}`}>
                  <p.icon size={17} />
                </div>
                <div>
                  <div className="text-ink text-sm font-bold">{p.title}</div>
                  <div className="text-muted text-xs mt-0.5 leading-relaxed">{p.body}</div>
                </div>
              </li>
            ))}
          </ul>
        </motion.div>

        <div className="relative text-subtle text-xs font-mono">
          © {new Date().getFullYear()} SastraCode
        </div>
      </section>

      {/* Right Form Panel */}
      <section className="relative flex items-center justify-center p-6 sm:p-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: EASE_OBSIDIAN }}
          className="w-full max-w-sm"
        >
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <Logo size={26} />
            <span className="font-display text-ink font-bold text-lg">SastraCode</span>
          </div>
          <span className="pill bg-accent/12 text-accent">{eyebrow}</span>
          <h1 className="font-display text-ink text-2xl sm:text-3xl font-bold tracking-tight mt-2.5">
            {title}
          </h1>
          <p className="text-muted text-sm mt-1.5">{subtitle}</p>
          <div className="mt-6 card p-6 border-2 border-line">{children}</div>
        </motion.div>
      </section>
    </main>
  );
}
