export declare const mine: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    on: boolean;
    email: string;
    role: string;
    alerts: string[];
}>>;
export declare const set: import("convex/server").RegisteredMutation<"public", {
    on: boolean;
}, Promise<null>>;
/** A sample alert to the member's own email (a few an hour). */
export declare const sendTest: import("convex/server").RegisteredMutation<"public", {}, Promise<{
    email: string;
}>>;
