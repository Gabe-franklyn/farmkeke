import type { Id } from "../_generated/dataModel";
export declare const queue: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    groups: {
        riderId: Id<"riders">;
        name: string;
        bankName: string;
        last4: string;
        accountName: string;
        verifiedAt: number;
        orders: {
            orderId: import("convex/values").GenericId<"orders">;
            number: string;
            fee: number;
            date: number;
            stage: string;
        }[];
    }[];
    capped: boolean;
    refunds: number;
    inFlight: number;
    failed: number;
    processing: number;
}>>;
export declare const history: import("convex/server").RegisteredQuery<"public", {
    paginationOpts: {
        id?: number;
        endCursor?: string | null;
        maximumRowsRead?: number;
        maximumBytesRead?: number;
        numItems: number;
        cursor: string | null;
    };
}, Promise<{
    page: {
        _id: import("convex/values").GenericId<"riderPayouts">;
        riderId: import("convex/values").GenericId<"riders">;
        name: string;
        reference: string;
        status: "failed" | "pending" | "sent" | "reversed";
        grossKobo: number;
        amountKobo: number;
        feeKobo: number;
        bank: string;
        mode: string;
        createdAt: number;
        sentAt: number | null;
        numbers: string[];
        failure: string;
        staff: string;
        verifiedAt: number;
        destination: string;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
export declare const release: import("convex/server").RegisteredMutation<"public", {
    reason?: string | undefined;
    retryId?: import("convex/values").GenericId<"riderPayouts"> | undefined;
    verifiedAt: number;
    riderId: import("convex/values").GenericId<"riders">;
    grossKobo: number;
    orderIds: import("convex/values").GenericId<"orders">[];
    netKobo: number;
}, Promise<string>>;
