import { motion } from "motion/react";

export const WINGO_MODES = [
  { id: "30s", label: "Wingo 30s", duration: 30, shortLabel: "30s" },
  { id: "1m", label: "Wingo 1 Min", duration: 60, shortLabel: "1 Min" },
  { id: "3m", label: "Wingo 3 Min", duration: 180, shortLabel: "3 Min" },
  { id: "5m", label: "Wingo 5 Min", duration: 300, shortLabel: "5 Min" },
] as const;

export type WingoModeId = (typeof WINGO_MODES)[number]["id"];

interface WingoModeSelectorProps {
  activeMode: WingoModeId;
  onModeChange: (mode: WingoModeId) => void;
  timers: Record<WingoModeId, number>;
}

const MODE_COLORS: Record<
  WingoModeId,
  { bg: string; text: string; glow: string }
> = {
  "30s": { bg: "bg-game-red", text: "text-white", glow: "shadow-glow-red" },
  "1m": { bg: "bg-game-green", text: "text-white", glow: "shadow-glow-green" },
  "3m": {
    bg: "bg-game-violet",
    text: "text-white",
    glow: "shadow-glow-violet",
  },
  "5m": { bg: "bg-game-gold", text: "text-black", glow: "shadow-glow-gold" },
};

function formatShort(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m > 0) return `${m}:${String(s).padStart(2, "0")}`;
  return `${s}s`;
}

export default function WingoModeSelector({
  activeMode,
  onModeChange,
  timers,
}: WingoModeSelectorProps) {
  return (
    <div className="px-4 pt-3 pb-1">
      <div
        className="flex gap-2 overflow-x-auto scrollbar-hide pb-1"
        style={{ scrollbarWidth: "none" }}
      >
        {WINGO_MODES.map((mode) => {
          const isActive = activeMode === mode.id;
          const colors = MODE_COLORS[mode.id];
          const timeLeft = timers[mode.id];
          const isLow = timeLeft <= 5;

          return (
            <motion.button
              key={mode.id}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => onModeChange(mode.id)}
              data-ocid={`wingo.${mode.id}.tab`}
              className={`
                flex-shrink-0 flex flex-col items-center px-3.5 py-2.5 rounded-2xl
                border-2 transition-all duration-200 min-w-[82px]
                ${
                  isActive
                    ? `${colors.bg} ${colors.text} ${colors.glow} border-transparent`
                    : "bg-secondary/60 text-muted-foreground border-border hover:border-foreground/30"
                }
              `}
            >
              <span
                className={`text-[11px] font-bold uppercase tracking-wide leading-tight ${
                  isActive ? "opacity-90" : ""
                }`}
              >
                Wingo
              </span>
              <span
                className={`text-base font-black leading-tight ${
                  isActive ? "" : "text-foreground"
                }`}
              >
                {mode.shortLabel}
              </span>
              <span
                className={`text-[11px] font-mono font-bold mt-0.5 ${
                  isLow && isActive
                    ? "text-white animate-pulse"
                    : isLow
                      ? "text-game-red animate-pulse"
                      : isActive
                        ? "opacity-80"
                        : "text-muted-foreground"
                }`}
              >
                {formatShort(timeLeft)}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
