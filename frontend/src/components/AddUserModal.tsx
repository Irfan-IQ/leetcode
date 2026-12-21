"use client";
import { useEffect, useState } from "react";
import { X, UserPlus, Loader2 } from "lucide-react";
import { usersApi } from "@/lib/usersApi";
import { useToast } from "./Toast";

export function AddUserModal({ onClose, onAdded }: { onClose: () => void; onAdded: () => void }) {
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) return;
    setBusy(true);
    try {
      await usersApi.add(trimmed);
      toast.success(`Added @${trimmed}`);
      onAdded();
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "add failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="card w-full max-w-md relative shadow-pop">
        <button className="absolute right-4 top-4 text-muted hover:text-white transition" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>
        <div className="w-10 h-10 rounded-lg bg-accent/10 text-accent flex items-center justify-center">
          <UserPlus size={18} />
        </div>
        <h2 className="text-white text-lg font-semibold mt-3 tracking-tight">Add a LeetCode user</h2>
        <p className="text-muted text-sm mt-1">
          Enter any public LeetCode username. We&apos;ll fetch their profile and run a background sync.
        </p>
        <form onSubmit={submit} className="mt-5 space-y-3">
          <input
            autoFocus
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. neal_wu"
            className="input"
            disabled={busy}
          />
          <div className="flex items-center justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="text-muted hover:text-white px-3 py-1.5 text-sm">
              Cancel
            </button>
            <button type="submit" disabled={busy || !username.trim()} className="btn-primary">
              {busy ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />} Add user
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
