import { motion } from "motion/react";
import type { Bet } from "../backend.d";

function getResultClass(n: number): string {
  if (n === 0) return "game-red-violet";
  if (n === 5) return "game-green-violet";
  if (n % 2 === 0) return "game-green";
  return "game-red";
}

interface BetHistoryTableProps {
  bets: Bet[];
}

export default function BetHistoryTable({ bets }: BetHistoryTableProps) {
  if (bets.length === 0) {
    return (
      <div
        className="card-game p-8 text-center"
        data-ocid="history.empty_state"
      >
        <div className="text-4xl mb-3">📋</div>
        <p className="text-muted-foreground text-sm">
          No bets placed yet.
          <br />
          Start betting to see your history!
        </p>
      </div>
    );
  }

  const reversed = [...bets].reverse();

  return (
    <div className="space-y-2" data-ocid="history.list">
      <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
        Your Bets
      </p>
      {reversed.map((bet, idx) => {
        const resultN = Number(bet.result);
        const won = bet.winnings > 0n;
        const colorLabel = bet.colorBets.map((c) => c.color).join(", ") || "—";
        const sizeLabel = bet.sizeBets.map((s) => s.size).join(", ") || "—";
        const key = `round-${String(bet.round)}-${idx}`;

        return (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.03 }}
            data-ocid={`history.item.${idx + 1}`}
            className="card-game p-3 flex items-center gap-3"
          >
            <div className={`result-chip ${getResultClass(resultN)}`}>
              {resultN}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs text-muted-foreground">
                  Round #{String(bet.round)}
                </span>
                <span className="text-xs bg-secondary px-1.5 py-0.5 rounded text-muted-foreground">
                  {colorLabel}
                </span>
                <span className="text-xs bg-secondary px-1.5 py-0.5 rounded text-muted-foreground">
                  {sizeLabel}
                </span>
              </div>
              <div className="text-xs mt-0.5">
                <span className="text-muted-foreground">Bet: </span>
                <span className="font-bold text-foreground">
                  ₹{Number(bet.amount)}
                </span>
              </div>
            </div>
            <div className="text-right">
              {bet.winnings > 0n ? (
                <span className="text-game-green font-bold text-sm">
                  +₹{Number(bet.winnings)}
                </span>
              ) : (
                <span className="text-game-red font-bold text-sm">
                  -₹{Number(bet.amount)}
                </span>
              )}
              <div
                className={`text-xs font-semibold ${won ? "text-game-green" : "text-game-red"}`}
              >
                {won ? "WON" : "LOST"}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
