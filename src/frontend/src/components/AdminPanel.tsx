import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { toast } from "sonner";
import { useRevealResult, useStartNewRound } from "../hooks/useQueries";

export default function AdminPanel() {
  const [resultNum, setResultNum] = useState("0");
  const startRound = useStartNewRound();
  const revealResult = useRevealResult();

  const handleStart = async () => {
    try {
      await startRound.mutateAsync();
      toast.success("New round started!");
    } catch {
      toast.error("Failed to start round.");
    }
  };

  const handleReveal = async () => {
    const n = Number.parseInt(resultNum, 10);
    if (Number.isNaN(n) || n < 0 || n > 9) {
      toast.error("Result must be 0-9");
      return;
    }
    try {
      await revealResult.mutateAsync(BigInt(n));
      toast.success(`Result revealed: ${n}`);
    } catch {
      toast.error("Failed to reveal result.");
    }
  };

  return (
    <div className="mx-4 my-2 p-3 rounded-xl border border-dashed border-border bg-muted/20">
      <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">
        ⚙️ Admin Controls
      </p>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={handleStart}
          disabled={startRound.isPending}
          data-ocid="admin.primary_button"
          className="text-xs flex-1"
        >
          {startRound.isPending ? "Starting..." : "Start New Round"}
        </Button>
        <Input
          type="number"
          value={resultNum}
          onChange={(e) => setResultNum(e.target.value)}
          min="0"
          max="9"
          data-ocid="admin.input"
          className="w-16 text-center text-sm h-8"
        />
        <Button
          size="sm"
          variant="outline"
          onClick={handleReveal}
          disabled={revealResult.isPending}
          data-ocid="admin.secondary_button"
          className="text-xs flex-1"
        >
          {revealResult.isPending ? "Revealing..." : "Reveal Result"}
        </Button>
      </div>
    </div>
  );
}
