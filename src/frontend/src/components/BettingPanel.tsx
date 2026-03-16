import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { usePlaceBet } from "../hooks/useQueries";

const QUICK_AMOUNTS = [10, 50, 100, 500];

const COLOR_OPTIONS = [
  {
    id: 0n,
    label: "RED",
    emoji: "🔴",
    cls: "game-red",
    shadow: "shadow-glow-red",
    textCls: "text-white",
  },
  {
    id: 1n,
    label: "GREEN",
    emoji: "🟢",
    cls: "game-green",
    shadow: "shadow-glow-green",
    textCls: "text-white",
  },
  {
    id: 2n,
    label: "VIOLET",
    emoji: "🟣",
    cls: "game-violet",
    shadow: "shadow-glow-violet",
    textCls: "text-white",
  },
];

const SIZE_OPTIONS = [
  { id: 0n, label: "BIG", emoji: "⬆️", desc: "5-9" },
  { id: 1n, label: "SMALL", emoji: "⬇️", desc: "0-4" },
];

interface BettingPanelProps {
  bettingOpen: boolean;
}

export default function BettingPanel({ bettingOpen }: BettingPanelProps) {
  const [selectedColor, setSelectedColor] = useState<bigint | null>(null);
  const [selectedSize, setSelectedSize] = useState<bigint | null>(null);
  const [amount, setAmount] = useState<string>("50");

  const placeBet = usePlaceBet();

  const handlePlaceBet = async () => {
    if (selectedColor === null && selectedSize === null) {
      toast.error("Please select a color or size to bet on!");
      return;
    }
    const amtNum = Number.parseInt(amount, 10);
    if (!amtNum || amtNum <= 0) {
      toast.error("Enter a valid amount!");
      return;
    }
    try {
      await placeBet.mutateAsync({
        colorCents: selectedColor ?? -1n,
        sizeCents: selectedSize ?? -1n,
        amount: BigInt(amtNum),
      });
      toast.success("✅ Bet placed successfully!");
      setSelectedColor(null);
      setSelectedSize(null);
      setAmount("50");
    } catch {
      toast.error("Failed to place bet. Try again.");
    }
  };

  if (!bettingOpen) {
    return (
      <div className="card-game p-8 text-center" data-ocid="betting.panel">
        <div className="text-5xl mb-3">⏳</div>
        <h3 className="font-display text-xl font-bold text-game-red mb-1">
          Betting Closed
        </h3>
        <p className="text-sm text-muted-foreground">
          Wait for the next round to place your bet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-ocid="betting.panel">
      {/* Color Selection */}
      <div>
        <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">
          Choose Color
        </p>
        <div className="grid grid-cols-3 gap-2">
          {COLOR_OPTIONS.map((opt) => (
            <motion.button
              type="button"
              key={String(opt.id)}
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.03 }}
              onClick={() =>
                setSelectedColor(selectedColor === opt.id ? null : opt.id)
              }
              data-ocid={`color.button.${Number(opt.id) + 1}`}
              className={`
                relative h-16 rounded-xl font-display font-bold text-sm ${opt.cls} ${opt.textCls}
                transition-all duration-150 overflow-hidden
                ${
                  selectedColor === opt.id
                    ? `ring-2 ring-white ring-offset-2 ring-offset-background scale-105 ${opt.shadow}`
                    : "opacity-80 hover:opacity-100"
                }
              `}
            >
              <span className="block text-lg">{opt.emoji}</span>
              <span className="block">{opt.label}</span>
              {selectedColor === opt.id && (
                <div className="absolute top-1 right-1 bg-white/30 rounded-full w-4 h-4 flex items-center justify-center text-[10px]">
                  ✓
                </div>
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Size Selection */}
      <div>
        <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">
          Choose Size
        </p>
        <div className="grid grid-cols-2 gap-2">
          {SIZE_OPTIONS.map((opt) => (
            <motion.button
              type="button"
              key={String(opt.id)}
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.03 }}
              onClick={() =>
                setSelectedSize(selectedSize === opt.id ? null : opt.id)
              }
              data-ocid={`size.button.${Number(opt.id) + 1}`}
              className={`
                h-14 rounded-xl border-2 font-display font-bold text-sm transition-all duration-150
                ${
                  selectedSize === opt.id
                    ? "border-foreground bg-secondary text-foreground ring-1 ring-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-foreground/50"
                }
              `}
            >
              <span className="block text-lg">{opt.emoji}</span>
              <span>{opt.label}</span>
              <span className="text-xs font-normal">({opt.desc})</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Amount */}
      <div>
        <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">
          Bet Amount (₹)
        </p>
        <div className="flex gap-1.5 mb-2">
          {QUICK_AMOUNTS.map((a, i) => (
            <button
              type="button"
              key={a}
              onClick={() => setAmount(String(a))}
              data-ocid={`amount.button.${i + 1}`}
              className={`flex-1 h-8 rounded-lg text-xs font-bold transition-all ${
                amount === String(a)
                  ? "bg-game-gold text-black"
                  : "bg-secondary text-muted-foreground hover:bg-secondary/80"
              }`}
            >
              ₹{a}
            </button>
          ))}
        </div>
        <Input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter amount"
          min="1"
          data-ocid="bet.input"
          className="bg-input border-border text-center text-lg font-bold h-12"
        />
      </div>

      {/* Place Bet Button */}
      <motion.div whileTap={{ scale: 0.97 }}>
        <Button
          onClick={handlePlaceBet}
          disabled={
            placeBet.isPending ||
            (selectedColor === null && selectedSize === null)
          }
          data-ocid="bet.submit_button"
          className="w-full h-14 text-lg font-display font-black rounded-xl bg-game-green text-black hover:bg-game-green/90 shadow-glow-green disabled:opacity-40"
        >
          {placeBet.isPending ? (
            <span className="flex items-center gap-2">
              <span className="animate-spin">⟳</span> Placing Bet...
            </span>
          ) : (
            "🎲 PLACE BET"
          )}
        </Button>
      </motion.div>

      {(selectedColor !== null || selectedSize !== null) && (
        <div className="card-game p-3 text-xs text-center text-muted-foreground">
          Betting <span className="text-game-gold font-bold">₹{amount}</span> on{" "}
          {selectedColor !== null && (
            <span className="font-bold text-foreground">
              {COLOR_OPTIONS.find((c) => c.id === selectedColor)?.label}
            </span>
          )}
          {selectedColor !== null && selectedSize !== null && " + "}
          {selectedSize !== null && (
            <span className="font-bold text-foreground">
              {SIZE_OPTIONS.find((s) => s.id === selectedSize)?.label}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
