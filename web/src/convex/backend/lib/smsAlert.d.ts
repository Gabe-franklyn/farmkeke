import type { MutationCtx } from "../_generated/server";
export declare function alertSmsFailure(ctx: MutationCtx, p: {
    to: string;
    why: string;
    stage: "send" | "delivery";
}): Promise<void>;
