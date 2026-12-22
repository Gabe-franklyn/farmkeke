import { ConvexError, v } from "convex/values";
import { internal } from "../_generated/api";
import { action, internalMutation, type MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { requireStaff } from "../lib/auth";
import { bankName } from "../lib/banks";
import { paymentsHealth, paystack } from "../lib/paystack";
import { hitLimit } from "../lib/rateLimit";

const bank = { bankCode: v.string(), accountNumber: v.string() };

export const gate = internalMutation({
  args: {},
  returns: v.id("users"),
  handler: async (ctx) => {
    const staff = await requireStaff(ctx, "riders.manage");
    await hitLimit(ctx, "rider-bank:" + staff._id, 15, 600_000);
    return staff._id;
  },
});

export const verify = action({
  args: bank,
  returns: v.object({ checkId: v.id("riderBankChecks"), accountName: v.string() }),
  handler: async (ctx, args): Promise<{ checkId: Id<"riderBankChecks">; accountName: string }> => {
    const staffId = await ctx.runMutation(internal.admin.riderBank.gate, {});
    const { bankCode, accountNumber } = args;
    const name = bankName(bankCode);
    if (!name || !/^\d{10}$/.test(accountNumber)) throw new ConvexError({ code: "INVALID_ACCOUNT_NUMBER" });
    const mode = paymentsHealth().keyMode;
    if (mode === "missing") throw new ConvexError({ code: "PAYSTACK_UNAVAILABLE" });
    const lookup = await paystack<{ account_name: string; account_number: string }>(
      `/bank/resolve?account_number=${accountNumber}&bank_code=${encodeURIComponent(bankCode)}`,
    );
    if (!lookup.ok || lookup.data.account_number !== accountNumber || !lookup.data.account_name?.trim())
      throw new ConvexError({ code: "ACCOUNT_NOT_FOUND" });
    const accountName = lookup.data.account_name.trim();
    const recipient = await paystack<{ recipient_code: string; active?: boolean }>("/transferrecipient", {
      body: { type: "nuban", currency: "NGN", bank_code: bankCode, account_number: accountNumber, name: accountName },
    });
    if (!recipient.ok || !recipient.data.recipient_code || recipient.data.active === false)
      throw new ConvexError({ code: "RECIPIENT_FAILED" });
    const checkId = await ctx.runMutation(internal.admin.riderBank.record, {
      ...args,
      staffId,
      bankName: name,
      accountName,
      mode,
      recipientCode: recipient.data.recipient_code,
    });
    return { checkId, accountName };
  },
});

// The browser never supplies a trusted recipient code or account name.
export const record = internalMutation({
  args: {
    ...bank,
    staffId: v.id("users"),
    bankName: v.string(),
    accountName: v.string(),
    mode: v.string(),
    recipientCode: v.string(),
  },
  returns: v.id("riderBankChecks"),
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("riderBankChecks", args);
    await ctx.scheduler.runAfter(900_000, internal.admin.riderBank.expire, { id });
    return id;
  },
});

export const expire = internalMutation({
  args: { id: v.id("riderBankChecks") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    if (await ctx.db.get("riderBankChecks", id)) await ctx.db.delete("riderBankChecks", id);
    return null;
  },
});

export async function takeBank(ctx: MutationCtx, id: Id<"riderBankChecks">, staffId: Id<"users">) {
  const check = await ctx.db.get("riderBankChecks", id);
  if (!check || check.staffId !== staffId || Date.now() - check._creationTime >= 900_000 || check.mode !== paymentsHealth().keyMode)
    throw new ConvexError({ code: "REVERIFY_BANK" });
  await ctx.db.delete("riderBankChecks", id);
  const { bankName, bankCode, accountName, accountNumber, recipientCode, mode } = check;
  return { bankName, bankCode, accountName, accountNumber, recipientCode, recipientMode: mode, bankVerifiedAt: Date.now() };
}
