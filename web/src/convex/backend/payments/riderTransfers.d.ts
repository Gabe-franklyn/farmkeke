export declare const allowBalance: import("convex/server").RegisteredQuery<"internal", {}, Promise<null>>;
export declare const balance: import("convex/server").RegisteredAction<"public", {}, Promise<{
    amount: number | null;
    mode: "live" | "missing" | "test";
}>>;
export declare const begin: import("convex/server").RegisteredMutation<"internal", {
    reference: string;
}, Promise<{
    recipient: string;
    amount: number;
    fee: number;
} | null>>;
export declare const settle: import("convex/server").RegisteredMutation<"internal", {
    reason?: string | undefined;
    amountKobo?: number | undefined;
    transferCode?: string | undefined;
    reference: string;
    event: string;
}, Promise<null>>;
export declare const send: import("convex/server").RegisteredAction<"internal", {
    reference: string;
}, Promise<null>>;
export declare const pending: import("convex/server").RegisteredQuery<"internal", {
    reference: string;
}, Promise<number>>;
export declare const reconcile: import("convex/server").RegisteredAction<"public", {
    reference: string;
}, Promise<string>>;
