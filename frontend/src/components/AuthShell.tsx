import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Trophy, ShieldCheck, LineChart } from "lucide-react";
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
      {/* Left Brand Showcase */}
      <section className="relative hidden lg:flex flex-col justify-between p-12 border-r border-line overflow-hidden bg-bg-secondary/50">
        <div className="absolute inset-0 bg-obsidian-grid mask-radial-fade pointer-events-none" />
        <div
          className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(182,243,107,0.10) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-24 right-0 w-[360px] h-[360px] rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(85,214,139,0.08) 0%, transparent 70%)",
          }}
        />

        <Link to="/" className="relative flex items-center gap-2.5 w-fit group">
          <Logo size={28} className="transition-transform duration-200 group-hover:scale-105" />
          <span className="font-display text-ink font-semibold tracking-tight text-lg">
            SastraCode
          </span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE_OBSIDIAN }}
          className="relative space-y-6 max-w-md"
        >
          <h2 className="font-display text-ink text-3xl xl:text-4xl font-semibold tracking-tight leading-[1.12]">
            Where developers compete, connect and{" "}
            <span className="text-accent">evolve.</span>
          </h2>
          <p className="text-muted text-sm leading-relaxed">
            Sync your public LeetCode profile, follow friends, and run daily and weekly coding competitions inside private or public rooms.
          </p>
          <ul className="space-y-4 pt-2">
            {[
              {
                icon: LineChart,
                title: "Synced from LeetCode",
                body: "Solved counts, heatmaps, contests, and badges in one workspace.",
              },
              {
                icon: ShieldCheck,
                title: "Private or public rooms",
                body: "Create a room and invite friends with a shareable link or code.",
              },
              {
                icon: Trophy,
                title: "Daily & weekly winners",
                body: "Automatic leaderboards powered by accepted submissions.",
              },
            ].map((p) => (
              <li key={p.title} className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/20 text-accent flex items-center justify-center shrink-0">
                  <p.icon size={16} />
                </div>
                <div>
                  <div className="text-ink text-sm font-medium">{p.title}</div>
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
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE_OBSIDIAN }}
          className="w-full max-w-sm"
        >
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <Logo size={24} />
            <span className="font-display text-ink font-semibold text-base">SastraCode</span>
          </div>
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-accent font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            {eyebrow}
          </div>
          <h1 className="font-display text-ink text-2xl sm:text-3xl font-semibold tracking-tight mt-2">
            {title}
          </h1>
          <p className="text-muted text-sm mt-1.5">{subtitle}</p>
          <div className="mt-7 card p-6">{children}</div>
        </motion.div>
      </section>
    </main>
  );
}
