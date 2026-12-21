import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="max-w-xl mx-auto px-4 md:px-6 py-24 text-center">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-accent/10 text-accent flex items-center justify-center">
        <Compass size={26} />
      </div>
      <div className="text-[11px] uppercase tracking-[0.14em] text-accent font-medium mt-6">404</div>
      <h1 className="text-white text-3xl font-semibold tracking-tight mt-1">Page not found</h1>
      <p className="text-muted mt-2 max-w-md mx-auto">
        The URL you landed on doesn&apos;t exist (or has moved). Head back to the dashboard or browse the directory.
      </p>
      <div className="mt-6 flex items-center justify-center gap-2">
        <Link href="/" className="btn-ghost">Home</Link>
        <Link href="/dashboard" className="btn-primary">Dashboard</Link>
      </div>
    </main>
  );
}
