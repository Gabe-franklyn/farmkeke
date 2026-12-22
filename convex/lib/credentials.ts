import { retrieveAccount } from "@convex-dev/auth/server";
import { constantTimeEqual } from "@oslojs/crypto/subtle";
import { ConvexError } from "convex/values";
import { internal } from "../_generated/api";
import type { Doc, Id } from "../_generated/dataModel";
import type { ActionCtx } from "../_generated/server";
import { PASSWORD_PROVIDER } from "../accountsInternal";

const unavailable = () => new ConvexError({ code: "AUTH_UNAVAILABLE" });
const format = /^[0-9a-f]{32}:[0-9a-f]{128}$/;
const encoder = new TextEncoder();

// Only internal auth:store receives this envelope. Every entry point derives
// from the entire user input, even if it looks like an envelope or stored hash.
export async function prepareSecret(ctx: ActionCtx, password: string, salt?: string): Promise<string> {
  try {
    const hash: string = await ctx.runAction(internal.credentialHash.derive, { password, salt });
    if (!format.test(hash)) throw unavailable();
    return "scrypt:" + hash;
  } catch {
    throw unavailable();
  }
}

function unpack(secret: string) {
  if (!secret.startsWith("scrypt:") || !format.test(secret.slice(7))) throw unavailable();
  return secret.slice(7);
}

export const credentialCrypto = {
  hashSecret: async (secret: string) => unpack(secret),
  verifySecret: async (secret: string, stored: string) =>
    constantTimeEqual(encoder.encode(unpack(secret)), encoder.encode(stored)),
};

// A null result means a credential mismatch. Operational errors must never
// count as wrong PINs or tell someone that their password was wrong.
export async function matchCredential(
  ctx: ActionCtx, provider: string, id: string, password: string,
): Promise<Doc<"users"> | null> {
  const salt: string | null = await ctx.runQuery(internal.accountsInternal.credentialSalt, { provider, id });
  if (salt === "limited") throw new ConvexError({ code: "TOO_MANY_ATTEMPTS" });
  if (salt === null) return null;
  const secret = await prepareSecret(ctx, password, salt);
  try {
    const { user } = await retrieveAccount(ctx, { provider, account: { id, secret } });
    return user;
  } catch (error) {
    const reason = error instanceof Error ? error.message : "";
    if (reason === "InvalidSecret" || reason === "InvalidAccountId") return null;
    if (reason === "TooManyFailedAttempts") throw new ConvexError({ code: "TOO_MANY_ATTEMPTS" });
    throw unavailable();
  }
}

export async function checkPassword(
  ctx: ActionCtx, found: { accountId: Id<"authAccounts">; userId: Id<"users"> }, email: string, password: string,
): Promise<Doc<"users">> {
  const user = await matchCredential(ctx, PASSWORD_PROVIDER, email, password);
  if (!user || user._id !== found.userId) {
    const attemptsLeft: number = await ctx.runQuery(internal.accountsInternal.signInAttemptsLeft, {
      accountId: found.accountId, now: Date.now(),
    });
    throw new ConvexError(attemptsLeft < 1 ? { code: "TOO_MANY_ATTEMPTS" } : { code: "INVALID_CREDENTIALS", attemptsLeft });
  }
  if (user.blockedAt !== undefined) throw new ConvexError({ code: "BLOCKED" });
  return user;
}

// Convex Auth throws this specific error when a code is invalid or spent.
export function verificationFailed(error: unknown): never {
  if (error instanceof Error && error.message === "Could not verify code") {
    throw new ConvexError({ code: "INVALID_CODE" });
  }
  throw unavailable();
}
