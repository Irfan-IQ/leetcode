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
      ? "border-easy/35 bg-white text-ink"
      : toast.kind === "error"
        ? "border-danger/35 bg-[#FFF5F5] text-danger"
        : "border-line-strong bg-white text-ink";
  const iconBg =
    toast.kind === "success"
      ? "bg-lime text-ink"
      : toast.kind === "error"
        ? "bg-danger/15 text-danger"
        : "bg-sky/35 text-ink";
  const Icon = toast.kind === "success" ? CheckCircle2 : toast.kind === "error" ? AlertTriangle : Info;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.94 }}
      transition={{ type: "spring", stiffness: 360, damping: 26, ease: EASE_OBSIDIAN }}
      className={`pointer-events-auto rounded-2xl border-2 px-3.5 py-3 shadow-pop flex items-center gap-3 ${tone}`}
    >
      <span className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
        <Icon size={15} />
      </span>
      <div className="flex-1 text-sm font-medium leading-snug">{toast.message}</div>
      <button
        onClick={onClose}
        className="text-muted hover:text-ink transition-colors p-0.5"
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
