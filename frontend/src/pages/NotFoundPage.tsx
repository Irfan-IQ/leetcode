import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export function NotFoundPage() {
  return (
    <main className="max-w-xl mx-auto px-4 py-24 text-center">
      <div className="text-accent font-mono text-sm">404</div>
      <h1 className="text-white text-3xl font-semibold mt-2 tracking-tight">Page not found</h1>
      <p className="text-muted text-sm mt-2">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link to="/" className="btn-primary mt-6 inline-flex">
        <ArrowLeft size={14} /> Back home
      </Link>
    </main>
  );
}
