import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Bet } from "../backend.d";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useIsRegistered() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isRegistered"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isRegistered();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useBalance() {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ["balance"],
    queryFn: async () => {
      if (!actor) return 0n;
      return actor.getBalance();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 3000,
  });
}

export function useRoundInfo() {
  const { actor, isFetching } = useActor();
  return useQuery<{
    bettingOpen: boolean;
    timeRemaining: bigint;
    round: bigint;
  }>({
    queryKey: ["roundInfo"],
    queryFn: async () => {
      if (!actor) return { bettingOpen: false, timeRemaining: 0n, round: 0n };
      return actor.getRoundInfo();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 2000,
  });
}

export function useRoundHistory() {
  const { actor, isFetching } = useActor();
  return useQuery<Array<[bigint, bigint]>>({
    queryKey: ["roundHistory"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRoundHistory();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 4000,
  });
}

export function useBetHistory() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery<Array<Bet>>({
    queryKey: ["betHistory"],
    queryFn: async () => {
      if (!actor || !identity) return [];
      const principal = identity.getPrincipal();
      return actor.getBetHistory(principal);
    },
    enabled: !!actor && !isFetching && !!identity,
    refetchInterval: 5000,
  });
}

export function useLeaderboard() {
  const { actor, isFetching } = useActor();
  return useQuery<Array<[any, bigint]>>({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLeaderboard();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10000,
  });
}

export function useRegister() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.register();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["isRegistered"] });
      qc.invalidateQueries({ queryKey: ["balance"] });
    },
  });
}

export function usePlaceBet() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      colorCents,
      sizeCents,
      amount,
    }: { colorCents: bigint; sizeCents: bigint; amount: bigint }) => {
      if (!actor) throw new Error("No actor");
      return actor.placeBet(colorCents, sizeCents, amount);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["balance"] });
      qc.invalidateQueries({ queryKey: ["betHistory"] });
    },
  });
}

export function useStartNewRound() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.startNewRound();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["roundInfo"] });
    },
  });
}

export function useRevealResult() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (result: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.revealResult(result);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["roundInfo"] });
      qc.invalidateQueries({ queryKey: ["roundHistory"] });
      qc.invalidateQueries({ queryKey: ["balance"] });
      qc.invalidateQueries({ queryKey: ["betHistory"] });
    },
  });
}
