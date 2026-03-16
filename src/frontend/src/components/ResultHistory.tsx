import { motion } from "motion/react";

function getColorForNumber(n: number): { cls: string; label: string } {
  if (n === 0) return { cls: "game-red-violet", label: String(n) };
  if (n === 5) return { cls: "game-green-violet", label: String(n) };
  if (n % 2 === 0) return { cls: "game-green", label: String(n) };
  return { cls: "game-red", label: String(n) };
}

interface ResultHistoryProps {
  results: Array<[bigint, bigint]>;
}

export default function ResultHistory({ results }: ResultHistoryProps) {
  const last10 = results.slice(-10).reverse();

  return (
    <div className="px-4 py-2">
      <div className="card-game p-3">
        <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">
          Last Results
        </p>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {last10.length === 0 ? (
            <span
              className="text-xs text-muted-foreground"
              data-ocid="results.empty_state"
            >
              No results yet
            </span>
          ) : (
            last10.map(([roundNum, resultNum], idx) => {
              const n = Number(resultNum);
              const { cls, label } = getColorForNumber(n);
              return (
                <motion.div
                  key={String(roundNum)}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`result-chip ${cls} flex-shrink-0`}
                  title={`Round ${roundNum}: ${label}`}
                >
                  {label}
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
