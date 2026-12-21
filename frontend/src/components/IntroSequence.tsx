import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EASE_OBSIDIAN } from "./Motion";

const STORAGE_KEY = "sc_intro_seen";
const TAGLINE = ["Where", "developers", "compete,", "connect", "and", "evolve."];

export function IntroSequence() {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return !sessionStorage.getItem(STORAGE_KEY);
    } catch {
      return false;
    }
  });

  const finish = () => {
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore storage errors
    }
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;
    if (reduced) {
      finish();
      return;
    }
    const timer = window.setTimeout(finish, 2650);
    return () => window.clearTimeout(timer);
  }, [visible, reduced]);

  return (
    <AnimatePresence>
      {visible && !reduced && (
        <motion.div
          role="presentation"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.6, ease: EASE_OBSIDIAN }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#080B0A] overflow-hidden"
        >
          {/* Ambient obsidian grid texture */}
          <motion.div
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: EASE_OBSIDIAN }}
            className="absolute inset-0 bg-obsidian-grid mask-radial-fade pointer-events-none"
          />

          {/* Scene 1 — subtle ambient lime/emerald glow */}
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: [0, 0.75, 0.45], scale: [0.6, 1.05, 1.45] }}
            transition={{ duration: 2.5, times: [0, 0.45, 1], ease: EASE_OBSIDIAN }}
            className="absolute w-[520px] h-[520px] rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(182,243,107,0.16) 0%, rgba(85,214,139,0.08) 38%, transparent 72%)",
            }}
          />

          {/* Scene 3 — light sweep before exit */}
          <motion.div
            initial={{ x: "-120%", opacity: 0 }}
            animate={{ x: "140%", opacity: [0, 0.5, 0] }}
            transition={{ duration: 0.9, delay: 1.75, ease: EASE_OBSIDIAN }}
            className="absolute inset-y-0 w-1/3 pointer-events-none skew-x-[-18deg]"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(182,243,107,0.08) 50%, transparent 100%)",
            }}
          />

          {/* Centerpiece: Exact SastraCode Logo + Wordmark + Tagline */}
          <div className="relative flex flex-col items-center text-center px-6">
            <div className="flex items-center gap-4">
              {/* Preserved exact SastraCode SVG mark with animated stroke draw */}
              <motion.svg
                width={52}
                height={52}
                viewBox="0 0 32 32"
                xmlns="http://www.w3.org/2000/svg"
                initial={{ opacity: 0, scale: 0.72, rotate: -6 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 0.72, ease: EASE_OBSIDIAN }}
                className="drop-shadow-[0_12px_32px_rgba(182,243,107,0.28)]"
              >
                <defs>
                  <linearGradient id="intro-sc-g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#B6F36B" />
                    <stop offset="1" stopColor="#55D68B" />
                  </linearGradient>
                </defs>
                <rect x="1" y="1" width="30" height="30" rx="8" fill="url(#intro-sc-g)" />
                <motion.path
                  d="M11 10l-4 6 4 6M21 10l4 6-4 6M18 9l-4 14"
                  stroke="#080B0A"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.75, delay: 0.25, ease: EASE_OBSIDIAN }}
                />
              </motion.svg>

              {/* Scene 2 — Wordmark reveal */}
              <motion.span
                initial={{ opacity: 0, x: -12, filter: "blur(6px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.65, delay: 0.52, ease: EASE_OBSIDIAN }}
                className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-ink"
              >
                SastraCode
              </motion.span>
            </div>

            {/* Subtle hairline accent rule */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.78, ease: EASE_OBSIDIAN }}
              className="mt-5 h-px w-48 origin-center bg-gradient-to-r from-transparent via-accent/60 to-transparent"
            />

            {/* Staggered tagline reveal */}
            <p className="mt-4 flex flex-wrap items-center justify-center gap-x-1.5 text-sm sm:text-base text-muted tracking-wide">
              {TAGLINE.map((word, idx) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.42,
                    delay: 0.88 + idx * 0.085,
                    ease: EASE_OBSIDIAN,
                  }}
                  className={idx === TAGLINE.length - 1 ? "text-accent font-medium" : ""}
                >
                  {word}
                </motion.span>
              ))}
            </p>
          </div>

          {/* Non-intrusive skip button */}
          <button
            onClick={finish}
            className="absolute bottom-7 right-7 text-[11px] uppercase tracking-[0.14em] text-subtle hover:text-ink transition-colors px-3 py-1.5 rounded-full border border-transparent hover:border-line"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
