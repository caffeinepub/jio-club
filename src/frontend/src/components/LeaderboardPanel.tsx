import { Trophy } from "lucide-react";
import { motion } from "motion/react";

const RANK_EMOJIS = ["🥇", "🥈", "🥉"];

type LeaderboardEntry = [unknown, bigint];

interface LeaderboardPanelProps {
  entries: LeaderboardEntry[];
}

export default function LeaderboardPanel({ entries }: LeaderboardPanelProps) {
  if (entries.length === 0) {
    return (
      <div
        className="card-game p-8 text-center"
        data-ocid="leaderboard.empty_state"
      >
        <Trophy className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
        <p className="text-muted-foreground text-sm">
          Leaderboard is empty.
          <br />
          Be the first to win!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2" data-ocid="leaderboard.list">
      <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
        Top Players
      </p>
      {entries.map((entry, idx) => {
        const principal = entry[0];
        const playerBalance = entry[1];
        const shortAddr = `${String(principal).slice(0, 8)}...`;
        const isTop3 = idx < 3;
        return (
          <motion.div
            key={String(principal)}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            data-ocid={`leaderboard.item.${idx + 1}`}
            className={`card-game p-3 flex items-center gap-3 ${isTop3 ? "border-game-gold/30" : ""}`}
          >
            <div className="w-8 h-8 flex items-center justify-center">
              {idx < 3 ? (
                <span className="text-2xl">{RANK_EMOJIS[idx]}</span>
              ) : (
                <span className="font-display font-bold text-muted-foreground text-sm">
                  {idx + 1}
                </span>
              )}
            </div>
            <div className="flex-1">
              <div className="font-mono text-sm font-semibold text-foreground">
                {shortAddr}
              </div>
              <div className="text-xs text-muted-foreground">Player</div>
            </div>
            <div className="text-right">
              <div
                className={`font-display font-bold ${isTop3 ? "text-game-gold" : "text-foreground"}`}
              >
                ₹{Number(playerBalance).toLocaleString("en-IN")}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
