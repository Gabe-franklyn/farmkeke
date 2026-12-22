import type { Doc, Id } from "../_generated/dataModel";
import type { ActionCtx } from "../_generated/server";
export declare function prepareSecret(ctx: ActionCtx, password: string, salt?: string): Promise<string>;
export declare const credentialCrypto: {
    hashSecret: (secret: string) => Promise<string>;
    verifySecret: (secret: string, stored: string) => Promise<boolean>;
};
export declare function matchCredential(ctx: ActionCtx, provider: string, id: string, password: string): Promise<Doc<"users"> | null>;
export declare function checkPassword(ctx: ActionCtx, found: {
    accountId: Id<"authAccounts">;
    userId: Id<"users">;
}, email: string, password: string): Promise<Doc<"users">>;
export declare function verificationFailed(error: unknown): never;
