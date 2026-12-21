import { ReactNode } from "react";
import { Logo } from "./Logo";
import { Trophy, ShieldCheck, LineChart } from "lucide-react";

export function AuthShell({ eyebrow, title, subtitle, children }: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-[calc(100vh-3.5rem)] grid lg:grid-cols-2">
      <section className="relative hidden lg:flex flex-col justify-between p-10 border-r border-hairline overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-accent/10 blur-3xl" aria-hidden />
        <div className="absolute bottom-0 right-0 w-[380px] h-[380px] rounded-full bg-cyan-500/5 blur-3xl" aria-hidden />

        <div className="relative flex items-center gap-2">
          <Logo size={26} />
          <span className="text-white font-semibold tracking-tight text-lg">SastraCode</span>
        </div>

        <div className="relative space-y-5 max-w-sm">
          <h2 className="text-white text-3xl font-semibold tracking-tight leading-tight">
            A home for your LeetCode progress.
          </h2>
          <p className="text-muted leading-relaxed">
            Dashboards, friends, matches and rankings. Your public LeetCode data, in a shape you&apos;ll actually want to look at.
          </p>
          <ul className="space-y-3">
            {[
              { icon: LineChart, title: "Real GraphQL data", body: "Every number can be traced back to LeetCode's API." },
              { icon: ShieldCheck, title: "Bio-token verification", body: "Prove a profile is yours — no password required." },
              { icon: Trophy, title: "XP and rankings", body: "Compete with friends in your own private league." },
            ].map((p) => (
              <li key={p.title} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-md bg-accent/10 text-accent flex items-center justify-center shrink-0">
                  <p.icon size={16} />
                </div>
                <div>
                  <div className="text-white text-sm font-medium">{p.title}</div>
                  <div className="text-muted text-xs">{p.body}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative text-muted text-xs">
          Built on Next.js, Prisma, and LeetCode&apos;s public GraphQL API.
        </div>
      </section>

      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-6">
            <Logo size={20} />
            <span className="text-white font-semibold">SastraCode</span>
          </div>
          <div className="text-[11px] uppercase tracking-[0.14em] text-accent font-medium">{eyebrow}</div>
          <h1 className="text-white text-2xl font-semibold tracking-tight mt-1">{title}</h1>
          <p className="text-muted text-sm mt-1">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </section>
    </main>
  );
}
