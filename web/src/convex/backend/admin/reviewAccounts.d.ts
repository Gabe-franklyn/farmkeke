import type { Id } from "../_generated/dataModel";
export declare const createReviewFarmer: import("convex/server").RegisteredAction<"internal", {
    name?: string | undefined;
    farmName?: string | undefined;
    phone: string;
    pin: string;
}, Promise<{
    phone: string;
    farmId: Id<"farms">;
}>>;
export declare const writeReviewFarmer: import("convex/server").RegisteredMutation<"internal", {
    phone: string;
    name: string;
    farmName: string;
    secret: string;
}, Promise<Id<"farms">>>;
