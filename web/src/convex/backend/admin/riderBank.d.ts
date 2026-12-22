import { type MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
export declare const gate: import("convex/server").RegisteredMutation<"internal", {}, Promise<import("convex/values").GenericId<"users">>>;
export declare const verify: import("convex/server").RegisteredAction<"public", {
    bankCode: string;
    accountNumber: string;
}, Promise<{
    checkId: Id<"riderBankChecks">;
    accountName: string;
}>>;
export declare const record: import("convex/server").RegisteredMutation<"internal", {
    bankCode: string;
    bankName: string;
    accountNumber: string;
    accountName: string;
    staffId: import("convex/values").GenericId<"users">;
    recipientCode: string;
    mode: string;
}, Promise<import("convex/values").GenericId<"riderBankChecks">>>;
export declare const expire: import("convex/server").RegisteredMutation<"internal", {
    id: import("convex/values").GenericId<"riderBankChecks">;
}, Promise<null>>;
export declare function takeBank(ctx: MutationCtx, id: Id<"riderBankChecks">, staffId: Id<"users">): Promise<{
    bankName: string;
    bankCode: string;
    accountName: string;
    accountNumber: string;
    recipientCode: string;
    recipientMode: "live" | "missing" | "test";
    bankVerifiedAt: number;
}>;
