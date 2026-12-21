"use client";
import { useState } from "react";
import { X, UserPlus, Loader2 } from "lucide-react";
import { usersApi } from "@/lib/usersApi";

export function AddUserModal({ onClose, onAdded }: { onClose: () => void; onAdded: () => void }) {
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) return;
    setBusy(true);
    setError(null);
    try {
      await usersApi.add(trimmed);
      onAdded();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" role="dialog">
      <div className="card w-full max-w-md relative animate-in fade-in zoom-in">
        <button className="absolute right-4 top-4 text-muted hover:text-white" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>
        <h2 className="text-white text-lg font-semibold flex items-center gap-2">
          <UserPlus size={18} /> Add LeetCode User
        </h2>
        <p className="text-muted text-sm mt-1">
          Enter a public LeetCode username. We&apos;ll fetch their profile and start a background sync.
        </p>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <input
            autoFocus
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="leetcode-username"
            className="w-full rounded-md bg-panel2 border border-line focus:border-accent outline-none px-3 py-2 text-white placeholder:text-muted"
            disabled={busy}
          />
          {error && <div className="text-sm text-red-400">{error}</div>}
          <div className="flex items-center justify-end gap-2">
            <button type="button" onClick={onClose} className="text-muted hover:text-white px-3 py-1.5 text-sm">
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy || !username.trim()}
              className="inline-flex items-center gap-1 rounded-md bg-accent text-black px-4 py-1.5 text-sm font-medium disabled:opacity-60"
            >
              {busy ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
