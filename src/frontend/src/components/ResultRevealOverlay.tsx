import { AnimatePresence, motion } from "motion/react";

const RESULT_COLORS: Record<
  string,
  { label: string; emoji: string; cls: string }
> = {
  "0": { label: "RED", emoji: "🔴", cls: "text-game-red" },
  "1": { label: "GREEN", emoji: "🟢", cls: "text-game-green" },
  "2": { label: "VIOLET", emoji: "🟣", cls: "text-game-violet" },
  "3": { label: "RED", emoji: "🔴", cls: "text-game-red" },
  "4": { label: "GREEN", emoji: "🟢", cls: "text-game-green" },
  "5": { label: "VIOLET", emoji: "🟣", cls: "text-game-violet" },
  "6": { label: "RED", emoji: "🔴", cls: "text-game-red" },
  "7": { label: "GREEN", emoji: "🟢", cls: "text-game-green" },
  "8": { label: "VIOLET", emoji: "🟣", cls: "text-game-violet" },
  "9": { label: "GREEN", emoji: "🟢", cls: "text-game-green" },
};

interface ResultRevealOverlayProps {
  result: number | null;
}

export default function ResultRevealOverlay({
  result,
}: ResultRevealOverlayProps) {
  const info = result !== null ? RESULT_COLORS[String(result)] : null;
  const isBig = result !== null && result >= 5;

  return (
    <AnimatePresence>
      {result !== null && info && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.5, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 1.2, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="card-game p-8 text-center mx-8 max-w-sm w-full"
          >
            <div className="text-7xl mb-3">{info.emoji}</div>
            <div
              className={`text-6xl font-display font-black ${info.cls} mb-2`}
            >
              {result}
            </div>
            <div className={`text-2xl font-display font-bold ${info.cls}`}>
              {info.label}
            </div>
            <div className="text-lg font-bold text-foreground mt-1">
              {isBig ? "⬆️ BIG" : "⬇️ SMALL"}
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Next round starting...
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
