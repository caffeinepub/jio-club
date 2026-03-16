import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Crown,
  History,
  LogIn,
  LogOut,
  Settings,
  Trophy,
  Wallet,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useBalance,
  useBetHistory,
  useIsRegistered,
  useLeaderboard,
  useRegister,
  useRevealResult,
  useRoundHistory,
  useRoundInfo,
  useStartNewRound,
} from "../hooks/useQueries";
import AdminPanel from "./AdminPanel";
import BetHistoryTable from "./BetHistoryTable";
import BettingPanel from "./BettingPanel";
import LeaderboardPanel from "./LeaderboardPanel";
import RegisterScreen from "./RegisterScreen";
import ResultHistory from "./ResultHistory";
import ResultRevealOverlay from "./ResultRevealOverlay";
import RoundInfo from "./RoundInfo";
import WingoModeSelector, {
  WINGO_MODES,
  type WingoModeId,
} from "./WingoModeSelector";

type TimerState = Record<WingoModeId, number>;

const initialTimers = (): TimerState => {
  const t = {} as TimerState;
  for (const m of WINGO_MODES) t[m.id] = m.duration;
  return t;
};

export default function JioClubGame() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  const { data: isRegistered, isLoading: regLoading } = useIsRegistered();
  const { data: balance } = useBalance();
  const { data: roundInfo } = useRoundInfo();
  const { data: roundHistory } = useRoundHistory();
  const { data: betHistory } = useBetHistory();
  const { data: leaderboard } = useLeaderboard();
  const revealResult = useRevealResult();
  const startNewRound = useStartNewRound();

  const [activeTab, setActiveTab] = useState("game");
  const [showAdmin, setShowAdmin] = useState(false);
  const [wingoMode, setWingoMode] = useState<WingoModeId>("1m");
  const [timers, setTimers] = useState<TimerState>(initialTimers);
  const [revealedResult, setRevealedResult] = useState<number | null>(null);

  // Track which modes are in post-reveal cooldown (waiting before next round)
  const cooldownRef = useRef<Set<WingoModeId>>(new Set());
  const revealMutexRef = useRef<Set<WingoModeId>>(new Set());

  const formatBalance = (bal: bigint | undefined) => {
    if (bal === undefined) return "--";
    return Number(bal).toLocaleString("en-IN");
  };

  const handleTimerExpiry = useCallback(
    async (modeId: WingoModeId) => {
      if (revealMutexRef.current.has(modeId)) return;
      revealMutexRef.current.add(modeId);

      const randomResult = Math.floor(Math.random() * 10);

      // Show overlay only for the active mode
      if (modeId === wingoMode) {
        setRevealedResult(randomResult);
      }

      toast.success(
        `🎲 Result: ${randomResult} — ${randomResult >= 5 ? "BIG" : "SMALL"}`,
        {
          duration: 3000,
        },
      );

      try {
        await revealResult.mutateAsync(BigInt(randomResult));
      } catch {
        // silent — may fail if round already revealed
      }

      // Wait 3s then start next round
      setTimeout(async () => {
        try {
          await startNewRound.mutateAsync();
        } catch {
          // silent
        }

        // Reset this mode's timer
        const mode = WINGO_MODES.find((m) => m.id === modeId);
        if (mode) {
          setTimers((prev) => ({ ...prev, [modeId]: mode.duration }));
        }

        if (modeId === wingoMode) {
          setRevealedResult(null);
        }

        revealMutexRef.current.delete(modeId);
      }, 3000);
    },
    [wingoMode, revealResult, startNewRound],
  );

  // Single interval ticking all timers
  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) => {
        const next = { ...prev };
        for (const mode of WINGO_MODES) {
          if (
            !revealMutexRef.current.has(mode.id) &&
            !cooldownRef.current.has(mode.id)
          ) {
            next[mode.id] = Math.max(0, prev[mode.id] - 1);
          }
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Trigger expiry when any timer hits 0
  useEffect(() => {
    for (const mode of WINGO_MODES) {
      if (timers[mode.id] === 0 && !revealMutexRef.current.has(mode.id)) {
        handleTimerExpiry(mode.id);
      }
    }
  }, [timers, handleTimerExpiry]);

  const activeTimeLeft = timers[wingoMode];
  const activeDuration =
    WINGO_MODES.find((m) => m.id === wingoMode)?.duration ?? 60;
  const bettingOpen = activeTimeLeft > 5;

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto">
      {/* Header */}
      <header className="sticky top-0 z-50 px-4 py-3 flex items-center justify-between bg-background/90 backdrop-blur-md border-b border-border">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Crown className="w-7 h-7 text-game-gold" fill="currentColor" />
            <div className="absolute inset-0 blur-md bg-game-gold/40 rounded-full" />
          </div>
          <span className="font-display text-2xl font-800 tracking-tight">
            <span className="text-game-red">JIO</span>
            <span className="text-foreground"> </span>
            <span className="text-game-green">CLUB</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isLoggedIn && (
            <div className="flex items-center gap-1.5 bg-secondary/80 border border-border rounded-full px-3 py-1.5">
              <Wallet className="w-3.5 h-3.5 text-game-gold" />
              <span className="font-display text-sm font-bold text-game-gold">
                ₹{formatBalance(balance)}
              </span>
            </div>
          )}
          {isLoggedIn ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => clear()}
              data-ocid="header.button"
              className="h-8 w-8 p-0 rounded-full"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={() => login()}
              disabled={isLoggingIn}
              data-ocid="header.primary_button"
              className="bg-game-red hover:bg-game-red/90 text-white text-xs font-bold rounded-full px-4"
            >
              {isLoggingIn ? (
                "Logging in..."
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 mr-1" />
                  Login
                </>
              )}
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAdmin(!showAdmin)}
            data-ocid="header.secondary_button"
            className="h-8 w-8 p-0 rounded-full opacity-40 hover:opacity-100"
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Admin Panel */}
      <AnimatePresence>
        {showAdmin && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <AdminPanel />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {!isLoggedIn ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 gap-6">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center"
            >
              <div className="text-8xl mb-4">🎮</div>
              <h2 className="font-display text-3xl font-bold mb-2">
                Welcome to JIO CLUB
              </h2>
              <p className="text-muted-foreground text-sm mb-6">
                Predict colors, win big! Login to start playing.
              </p>
              <Button
                size="lg"
                onClick={() => login()}
                disabled={isLoggingIn}
                data-ocid="main.primary_button"
                className="bg-game-green hover:bg-game-green/90 text-black font-bold text-lg px-8 rounded-full shadow-glow-green"
              >
                {isLoggingIn ? "Logging in..." : "Login to Play"}
              </Button>
            </motion.div>

            {/* Last results preview */}
            {roundHistory && roundHistory.length > 0 && (
              <ResultHistory results={roundHistory} />
            )}
          </div>
        ) : regLoading ? (
          <div
            className="flex-1 flex items-center justify-center"
            data-ocid="main.loading_state"
          >
            <div className="text-muted-foreground text-sm">Loading...</div>
          </div>
        ) : !isRegistered ? (
          <RegisterScreen />
        ) : (
          <div className="flex-1 flex flex-col gap-0">
            {/* Wingo Mode Selector */}
            <WingoModeSelector
              activeMode={wingoMode}
              onModeChange={setWingoMode}
              timers={timers}
            />

            {/* Round Info + Timer (uses frontend timer) */}
            <RoundInfo
              roundInfo={roundInfo}
              timeLeft={activeTimeLeft}
              totalDuration={activeDuration}
            />

            {/* Last Results */}
            {roundHistory && <ResultHistory results={roundHistory} />}

            {/* Main Tabs */}
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="flex-1 flex flex-col"
            >
              <TabsList className="mx-4 mt-4 bg-secondary border border-border grid grid-cols-3 rounded-xl p-1">
                <TabsTrigger
                  value="game"
                  data-ocid="game.tab"
                  className="rounded-lg font-semibold text-sm data-[state=active]:bg-game-red data-[state=active]:text-white"
                >
                  🎲 Bet
                </TabsTrigger>
                <TabsTrigger
                  value="history"
                  data-ocid="history.tab"
                  className="rounded-lg font-semibold text-sm data-[state=active]:bg-secondary data-[state=active]:text-foreground"
                >
                  <History className="w-3.5 h-3.5 mr-1 inline" />
                  History
                </TabsTrigger>
                <TabsTrigger
                  value="leaderboard"
                  data-ocid="leaderboard.tab"
                  className="rounded-lg font-semibold text-sm data-[state=active]:bg-game-gold data-[state=active]:text-black"
                >
                  <Trophy className="w-3.5 h-3.5 mr-1 inline" />
                  Top
                </TabsTrigger>
              </TabsList>

              <TabsContent value="game" className="flex-1 p-4">
                <BettingPanel bettingOpen={bettingOpen} />
              </TabsContent>
              <TabsContent value="history" className="flex-1 p-4">
                <BetHistoryTable bets={betHistory ?? []} />
              </TabsContent>
              <TabsContent value="leaderboard" className="flex-1 p-4">
                <LeaderboardPanel entries={leaderboard ?? []} />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>

      {/* Result Reveal Overlay */}
      <ResultRevealOverlay result={revealedResult} />

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-muted-foreground border-t border-border">
        © {new Date().getFullYear()}.{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground transition-colors"
        >
          Built with ❤️ using caffeine.ai
        </a>
      </footer>
    </div>
  );
}
