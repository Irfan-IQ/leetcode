"use client";
import Link from "next/link";
import { ArrowRight, Users, LineChart, Trophy, Terminal } from "lucide-react";
import { useAuth } from "@/lib/authContext";

export default function LandingPage() {
  const { user, loading } = useAuth();
  const primaryHref = loading ? "/" : user ? "/dashboard" : "/register";
  const primaryLabel = loading ? "…" : user ? "Open dashboard" : "Create your account";

  return (
    <main>
      <section className="max-w-5xl mx-auto px-4 md:px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 pill bg-accent/10 text-accent mb-6">
          <Terminal size={12} /> Phase 3 — Social coding platform
        </div>
        <h1 className="text-white text-4xl md:text-5xl font-semibold tracking-tight">
          Your LeetCode progress,<br />connected to your friends.
        </h1>
        <p className="text-muted mt-5 max-w-xl mx-auto">
          Track statistics, compare profiles, run coding matches, and climb rankings. Public LeetCode data, your private directory.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link href={primaryHref} className="btn-primary">
            {primaryLabel} <ArrowRight size={14} />
          </Link>
          <Link href="/users" className="btn-ghost">Browse directory</Link>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 md:px-6 pb-20 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Feature
          icon={LineChart}
          title="Real LeetCode data"
          body="Pulled directly from LeetCode's public GraphQL. No scraping, no mocks."
        />
        <Feature
          icon={Users}
          title="Multi-user directory"
          body="Track anyone with a public profile. Sort by solved, ranking or recently added."
        />
        <Feature
          icon={Trophy}
          title="Compete & earn XP"
          body="Daily challenges, 1v1 matches, rooms and rankings. Rolling out in stages."
        />
      </section>
    </main>
  );
}

function Feature({ icon: Icon, title, body }: { icon: React.ComponentType<{ size?: number; className?: string }>; title: string; body: string }) {
  return (
    <div className="card">
      <Icon size={20} className="text-accent" />
      <h3 className="text-white font-semibold mt-3">{title}</h3>
      <p className="text-muted text-sm mt-1 leading-relaxed">{body}</p>
    </div>
  );
}
