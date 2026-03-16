import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface SizeBet {
    size: string;
    amount: bigint;
}
export interface Bet {
    result: bigint;
    colorBets: Array<ColorBet>;
    winnings: bigint;
    amount: bigint;
    sizeBets: Array<SizeBet>;
    round: bigint;
}
export interface ColorBet {
    color: string;
    amount: bigint;
}
export interface backendInterface {
    getBalance(): Promise<bigint>;
    getBetHistory(user: Principal): Promise<Array<Bet>>;
    getLeaderboard(): Promise<Array<[Principal, bigint]>>;
    getRoundHistory(): Promise<Array<[bigint, bigint]>>;
    getRoundInfo(): Promise<{
        bettingOpen: boolean;
        timeRemaining: bigint;
        round: bigint;
    }>;
    isRegistered(): Promise<boolean>;
    placeBet(colorCents: bigint, sizeCents: bigint, amount: bigint): Promise<void>;
    register(): Promise<void>;
    revealResult(result: bigint): Promise<void>;
    startNewRound(): Promise<void>;
}
