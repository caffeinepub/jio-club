import { Button } from "@/components/ui/button";
import { motion } from "motion/react";
import { toast } from "sonner";
import { useRegister } from "../hooks/useQueries";

export default function RegisterScreen() {
  const register = useRegister();

  const handleRegister = async () => {
    try {
      await register.mutateAsync();
      toast.success("🎉 Welcome! You got ₹1,000 welcome bonus!");
    } catch {
      toast.error("Registration failed. Try again.");
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 gap-6">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center max-w-sm"
      >
        <div className="text-7xl mb-4">🎁</div>
        <h2 className="font-display text-3xl font-black mb-2">
          <span className="text-game-red">Join</span>{" "}
          <span className="text-game-green">JIO</span>{" "}
          <span className="text-game-violet">CLUB</span>
        </h2>
        <p className="text-muted-foreground text-sm mb-2">
          Register now and get
        </p>
        <div className="text-4xl font-display font-black text-game-gold mb-4">
          ₹1,000 FREE!
        </div>
        <p className="text-xs text-muted-foreground mb-6">
          Predict Red, Green, or Violet. Big or Small.
          <br />
          Win big with every correct prediction!
        </p>
        <Button
          size="lg"
          onClick={handleRegister}
          disabled={register.isPending}
          data-ocid="register.primary_button"
          className="w-full h-14 text-lg font-display font-black rounded-xl bg-game-green text-black hover:bg-game-green/90 shadow-glow-green"
        >
          {register.isPending ? "Registering..." : "🚀 Register & Play Now"}
        </Button>
      </motion.div>
    </div>
  );
}
