"use client";
import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Log to console; later pipe to a real error service.
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <main className="max-w-xl mx-auto px-4 md:px-6 py-24 text-center">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center">
        <AlertTriangle size={26} />
      </div>
      <div className="text-[11px] uppercase tracking-[0.14em] text-red-400 font-medium mt-6">Error</div>
      <h1 className="text-white text-3xl font-semibold tracking-tight mt-1">Something went wrong</h1>
      <p className="text-muted mt-2 max-w-md mx-auto text-sm">{error.message}</p>
      <div className="mt-6 flex items-center justify-center gap-2">
        <button onClick={reset} className="btn-primary"><RefreshCw size={14} /> Try again</button>
      </div>
    </main>
  );
}
