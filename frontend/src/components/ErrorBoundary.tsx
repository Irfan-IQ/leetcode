import React from "react";
import { AlertCircle } from "lucide-react";

interface State {
  error: Error | null;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <main className="max-w-2xl mx-auto px-4 py-16">
          <div className="card space-y-3">
            <h1 className="text-white font-semibold flex items-center gap-2">
              <AlertCircle className="text-red-400" size={18} /> Something went wrong
            </h1>
            <p className="text-muted text-sm">{this.state.error.message}</p>
            <button onClick={() => window.location.reload()} className="btn-ghost">
              Reload page
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
