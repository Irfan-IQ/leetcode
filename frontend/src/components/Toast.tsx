import { createContext, ReactNode, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { EASE_OBSIDIAN } from "./Motion";

export type ToastKind = "success" | "error" | "info";
interface Toast {
  id: string;
  kind: ToastKind;
  message: string;
}
interface Ctx {
  toast: (message: string, kind?: ToastKind) => void;
  success: (m: string) => void;
  error: (m: string) => void;
}
const ToastCtx = createContext<Ctx | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);

  const toast = useCallback((message: string, kind: ToastKind = "info") => {
    const id = Math.random().toString(36).slice(2);
    setItems((prev) => [...prev, { id, kind, message }]);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 4500);
  }, []);

  const value: Ctx = {
    toast,
    success: (m) => toast(m, "success"),
    error: (m) => toast(m, "error"),
  };

  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="fixed z-50 bottom-5 right-5 flex flex-col gap-2 w-[calc(100vw-2.5rem)] max-w-sm pointer-events-none">
        <AnimatePresence>
          {items.map((t) => (
            <ToastItem
              key={t.id}
              toast={t}
              onClose={() => setItems((prev) => prev.filter((x) => x.id !== t.id))}
            />
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

function ToastItem({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const tone =
    toast.kind === "success"
      ? "border-accent/30 bg-[#121A16]/95 text-ink"
      : toast.kind === "error"
        ? "border-danger/35 bg-[#1a1113]/95 text-danger"
        : "border-line-strong bg-[#121A16]/95 text-ink";
  const iconTone =
    toast.kind === "success"
      ? "text-accent"
      : toast.kind === "error"
        ? "text-danger"
        : "text-emerald2";
  const Icon = toast.kind === "success" ? CheckCircle2 : toast.kind === "error" ? AlertTriangle : Info;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ duration: 0.24, ease: EASE_OBSIDIAN }}
      className={`pointer-events-auto rounded-xl border px-3.5 py-3 shadow-pop backdrop-blur-xl flex items-start gap-2.5 ${tone}`}
    >
      <Icon size={16} className={`mt-0.5 shrink-0 ${iconTone}`} />
      <div className="flex-1 text-sm leading-snug">{toast.message}</div>
      <button
        onClick={onClose}
        className="text-muted hover:text-ink transition-colors"
        aria-label="Dismiss notification"
      >
        <X size={14} />
      </button>
    </motion.div>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used within <ToastProvider>");
  return ctx;
}
