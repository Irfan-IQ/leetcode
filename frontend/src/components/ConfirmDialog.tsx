"use client";
import { AlertTriangle, Loader2 } from "lucide-react";

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Remove",
  busy = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" role="dialog">
      <div className="card w-full max-w-md">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-red-500/15 text-red-400 flex items-center justify-center shrink-0">
            <AlertTriangle size={18} />
          </div>
          <div className="flex-1">
            <h3 className="text-white font-semibold">{title}</h3>
            <p className="text-muted text-sm mt-1">{message}</p>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-end gap-2">
          <button onClick={onCancel} className="text-muted hover:text-white px-3 py-1.5 text-sm">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={busy}
            className="inline-flex items-center gap-1 rounded-md bg-red-500 text-white px-4 py-1.5 text-sm font-medium disabled:opacity-60"
          >
            {busy && <Loader2 size={14} className="animate-spin" />} {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
