import { Progress } from "@/components/ui/progress";
import { AnimatePresence, motion } from "motion/react";

interface RoundInfoProps {
  roundInfo?: { bettingOpen: boolean; timeRemaining: bigint; round: bigint };
  timeLeft?: number;
  totalDuration?: number;
}

export default function RoundInfo({
  roundInfo,
  timeLeft: propTimeLeft,
  totalDuration = 60,
}: RoundInfoProps) {
  const timeLeft =
    propTimeLeft !== undefined
      ? propTimeLeft
      : roundInfo
        ? Number(roundInfo.timeRemaining)
        : 0;
  const isOpen = timeLeft > 5;
  const round = roundInfo ? Number(roundInfo.round) : 0;
  const isWarning = timeLeft <= 5;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeStr = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  const progressPct = totalDuration > 0 ? (timeLeft / totalDuration) * 100 : 0;

  return (
    <div className="px-4 pt-2 pb-2">
      <div className="card-game p-4 text-center relative overflow-hidden">
        {/* Background glow */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            background: isOpen
              ? "radial-gradient(ellipse at center, oklch(0.72 0.24 145) 0%, transparent 70%)"
              : "radial-gradient(ellipse at center, oklch(0.62 0.26 25) 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
              Round
            </span>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                isOpen
                  ? "bg-game-green/20 text-game-green"
                  : "bg-game-red/20 text-game-red"
              }`}
            >
              {isWarning
                ? "⚠️ Closing Soon"
                : isOpen
                  ? "🟢 Betting Open"
                  : "🔴 Closed"}
            </span>
          </div>

          <div className="text-3xl font-display font-bold text-foreground mb-3">
            #{String(round).padStart(5, "0")}
          </div>

          {/* Timer */}
          <AnimatePresence mode="wait">
            <motion.div
              key={timeLeft}
              initial={{ scale: 1.15, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.2 }}
              className={`text-5xl font-display font-black tracking-tight ${
                isWarning ? "timer-warning text-game-red" : "text-foreground"
              }`}
            >
              {timeStr}
            </motion.div>
          </AnimatePresence>

          {/* Progress bar */}
          <div className="mt-3">
            <Progress
              value={progressPct}
              className={`h-2 ${
                isWarning ? "[&>div]:bg-game-red" : "[&>div]:bg-game-green"
              }`}
            />
          </div>

          {isWarning && timeLeft > 0 && (
            <p className="text-xs text-game-red font-bold mt-1.5 animate-pulse">
              ⏰ Closing in {timeLeft}s — place your bet now!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
