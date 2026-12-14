export declare const oneData: import("convex/server").RegisteredQuery<"internal", {
    force?: boolean | undefined;
    notificationId: import("convex/values").GenericId<"notifications">;
}, Promise<{
    kind: string;
    title: string;
    body: string;
    href: string;
    at: number;
    role: string;
} | null>>;
export declare const sendOne: import("convex/server").RegisteredAction<"internal", {
    force?: boolean | undefined;
    to: string;
    name: string;
    notificationId: import("convex/values").GenericId<"notifications">;
}, Promise<null>>;
/** What came in since the last email, and marks the follow-up done. */
export declare const takeFollowUp: import("convex/server").RegisteredMutation<"internal", {
    userId: import("convex/values").GenericId<"users">;
    kind: string;
    since: number;
}, Promise<{
    role: string;
    count: number;
    href: string;
    items: {
        title: string;
        body: string;
        at: number;
    }[];
} | null>>;
export declare const sendFollowUp: import("convex/server").RegisteredAction<"internal", {
    to: string;
    name: string;
    userId: import("convex/values").GenericId<"users">;
    kind: string;
    since: number;
}, Promise<null>>;
