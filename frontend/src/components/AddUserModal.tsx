import { useEffect, useState } from "react";
import { motion } from "framer-motion";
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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 backdrop-blur-sm p-4"
      role="dialog"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 360, damping: 26 }}
        className="card-elevated w-full max-w-md relative shadow-pop"
      >
        <button
          className="absolute right-4 top-4 text-muted hover:text-ink transition p-1.5 rounded-xl hover:bg-bg-secondary"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={16} />
        </button>
        <div className="w-11 h-11 rounded-2xl bg-sky/35 text-ink flex items-center justify-center">
          <UserPlus size={20} />
        </div>
        <h2 className="font-display text-ink text-xl font-bold mt-4 tracking-tight">
          Add a LeetCode user
        </h2>
        <p className="text-muted text-sm mt-1">
          Enter any public LeetCode username to track their stats, activity, and badges.
        </p>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <label className="label">LeetCode username</label>
            <input
              autoFocus
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. neal_wu"
              className="input"
              disabled={busy}
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={busy || !username.trim()} className="btn-primary">
              {busy ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />} Add user
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
