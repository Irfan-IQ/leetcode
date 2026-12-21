import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EASE_OBSIDIAN } from "./Motion";

const STORAGE_KEY = "sc_play_intro_seen";
const TAGLINE = ["Your", "coding", "journey,", "your", "playground."];

const FLOATERS = [
  { color: "#FFD45E", size: 64, x: "-38vw", y: "-26vh", shape: "rounded-full", rotate: 0, delay: 0.05 },
  { color: "#66C9F5", size: 52, x: "34vw", y: "-22vh", shape: "rounded-2xl", rotate: 18, delay: 0.12 },
  { color: "#B9ED55", size: 46, x: "-32vw", y: "24vh", shape: "rounded-2xl", rotate: -14, delay: 0.18 },
  { color: "#F6A6CA", size: 58, x: "36vw", y: "26vh", shape: "rounded-full", rotate: 0, delay: 0.22 },
  { color: "#FF795C", size: 32, x: "18vw", y: "-32vh", shape: "rounded-full", rotate: 0, delay: 0.16 },
  { color: "#7357F6", size: 28, x: "-18vw", y: "32vh", shape: "rounded-lg", rotate: 24, delay: 0.24 },
];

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
    const timer = window.setTimeout(finish, 2400);
    return () => window.clearTimeout(timer);
  }, [visible, reduced]);

  return (
    <AnimatePresence>
      {visible && !reduced && (
        <motion.div
          role="presentation"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.5, ease: EASE_OBSIDIAN }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#FFFDF5] overflow-hidden"
        >
          {/* Soft dot pattern */}
          <div className="absolute inset-0 bg-play-dots mask-radial-fade pointer-events-none opacity-80" />

          {/* Floating colorful geometric shapes */}
          {FLOATERS.map((f, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0, x: f.x, y: f.y, rotate: f.rotate - 20 }}
              animate={{
                opacity: 0.9,
                scale: [0, 1.15, 1],
                x: f.x,
                y: f.y,
                rotate: [f.rotate - 20, f.rotate + 6, f.rotate],
              }}
              transition={{
                duration: 0.75,
                delay: f.delay,
                ease: EASE_OBSIDIAN,
              }}
              className={`absolute ${f.shape} border-2 border-[#252334]/10 shadow-sm pointer-events-none`}
              style={{
                width: f.size,
                height: f.size,
                backgroundColor: f.color,
              }}
            />
          ))}

          {/* Centerpiece: Exact SastraCode Logo + Wordmark + Tagline */}
          <div className="relative flex flex-col items-center text-center px-6">
            <div className="flex items-center gap-4">
              <motion.svg
                width={60}
                height={60}
                viewBox="0 0 32 32"
                xmlns="http://www.w3.org/2000/svg"
                initial={{ opacity: 0, scale: 0.4, rotate: -18 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 320,
                  damping: 18,
                  delay: 0.15,
                }}
                className="drop-shadow-[0_10px_22px_rgba(115,87,246,0.32)]"
              >
                <defs>
                  <linearGradient id="play-intro-g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#7357F6" />
                    <stop offset="1" stopColor="#947DFF" />
                  </linearGradient>
                </defs>
                <rect x="1" y="1" width="30" height="30" rx="9" fill="url(#play-intro-g)" />
                <motion.path
                  d="M11 10l-4 6 4 6M21 10l4 6-4 6M18 9l-4 14"
                  stroke="#FFFFFF"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, delay: 0.3, ease: EASE_OBSIDIAN }}
                />
              </motion.svg>

              <motion.span
                initial={{ opacity: 0, y: 18, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 280,
                  damping: 20,
                  delay: 0.36,
                }}
                className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink"
              >
                SastraCode
              </motion.span>
            </div>

            <p className="mt-5 flex flex-wrap items-center justify-center gap-x-1.5 text-base sm:text-lg text-muted font-medium">
              {TAGLINE.map((word, idx) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 22,
                    delay: 0.62 + idx * 0.08,
                  }}
                  className={
                    idx === TAGLINE.length - 1
                      ? "px-2.5 py-0.5 rounded-full bg-lime text-ink font-semibold"
                      : ""
                  }
                >
                  {word}
                </motion.span>
              ))}
            </p>
          </div>

          <button
            onClick={finish}
            className="absolute bottom-7 right-7 text-xs font-semibold text-muted hover:text-ink px-3.5 py-1.5 rounded-full border border-line-strong bg-panel transition-colors"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
