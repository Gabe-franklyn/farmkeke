// Sending payouts (held payments, 12 Dec 2026; see lib/payouts.ts). Staff
// release a farm's ready orders in one payout (admin/payouts.release); this
// sends it from Farmkeke's Paystack balance to the farm's bank account by
// Paystack Transfer. Paystack confirms by webhook (transfer.success /
// transfer.failed / transfer.reversed, http.ts). A failed payout keeps its
// orders and waits for staff to send it again with a fresh reference.
// Without a Paystack key (test mode) payouts are recorded as simulated.
import { v } from "convex/values";
import { internal } from "../_generated/api";
import type { Doc, Id } from "../_generated/dataModel";
import { internalAction, internalMutation, type MutationCtx } from "../_generated/server";
import { setLedgerStatus } from "../lib/ledgerTotals";
import { naira, notify, notifyStaff } from "../lib/notify";
import { fundingError, paystack } from "../lib/paystack";

/** The payout's ledger entries (one set per order, plus the fee and any debt). */
async function payoutEntries(ctx: MutationCtx, payoutId: Id<"payouts">) {
  return await ctx.db
    .query("ledgerEntries")
    .withIndex("by_payoutId", (q) => q.eq("payoutId", payoutId))
    .take(500);
}

/** Claims a payout for sending. Null if it's sent, failed, or already in flight. */
export const beginSend = internalMutation({
  args: { payoutId: v.id("payouts") },
  handler: async (ctx, args) => {
    const payout = await ctx.db.get("payouts", args.payoutId);
    if (payout === null || payout.status !== "pending" || payout.sending || payout.transferCode) return null;
    const farm = await ctx.db.get("farms", payout.farmId);
    if (farm === null) return null;
    await ctx.db.patch("payouts", payout._id, { sending: true, attempts: payout.attempts + 1, sendStartedAt: Date.now() });
    const recipients = await ctx.db
      .query("payoutRecipients")
      .withIndex("by_farmId", (q) => q.eq("farmId", farm._id))
      .take(10);
    const match = recipients.find((r) => r.bankCode === farm.bankCode && r.accountNumber === farm.accountNumber);
    return {
      farmId: farm._id,
      provider: payout.provider,
      amountKobo: payout.amountKobo,
      feeKobo: payout.feeKobo ?? 0,
      reference: payout.reference,
      recipientCode: match?.recipientCode ?? null,
      accountName: farm.accountName,
      accountNumber: farm.accountNumber,
      bankCode: farm.bankCode,
    };
  },
});

/** The farm's Paystack transfer recipient, kept for its current bank account. */
export const saveRecipient = internalMutation({
  args: { farmId: v.id("farms"), bankCode: v.string(), accountNumber: v.string(), recipientCode: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("payoutRecipients")
      .withIndex("by_farmId", (q) => q.eq("farmId", args.farmId))
      .take(10);
    for (const r of existing) await ctx.db.delete("payoutRecipients", r._id);
    await ctx.db.insert("payoutRecipients", args);
  },
});

/**
 * Gives a payout a fresh reference and puts it back to pending (Paystack
 * references are single-use). Used by admin/payouts.retry.
 */
export async function freshReference(ctx: MutationCtx, payout: Doc<"payouts">) {
  // "FKP-10001" or a retry of it, "FKP-10001-2": keep the payout's own number
  const base = payout.reference.replace(/^([^-]+-[^-]+)-\d+$/, "$1");
  const prefix = payout.provider === "paystack" && base.startsWith("FKP-") ? "fkp-" + base.slice(4).padStart(12, "0") : base;
  const reference = `${prefix}-${payout.attempts + 1}`;
  await ctx.db.patch("payouts", payout._id, {
    reference,
    status: "pending",
    sending: false,
    transferCode: undefined,
    failureReason: undefined,
  });
  for (const e of await payoutEntries(ctx, payout._id)) await setLedgerStatus(ctx, e, "pending");
  return reference;
}

type Claim = {
  farmId: Id<"farms">;
  provider: "paystack" | "simulated";
  amountKobo: number;
  feeKobo: number;
  reference: string;
  recipientCode: string | null;
  accountName: string;
  accountNumber: string;
  bankCode: string;
};

export const send = internalAction({
  args: { payoutId: v.id("payouts") },
  handler: async (ctx, args) => {
    const claim: Claim | null = await ctx.runMutation(internal.payments.payouts.beginSend, { payoutId: args.payoutId });
    if (claim === null) return;
    const finish = (status: "sent" | "pending" | "failed", extra: { transferCode?: string; reason?: string } = {}) =>
      ctx.runMutation(internal.payments.payouts.finishSend, { payoutId: args.payoutId, status, ...extra });

    if (claim.provider === "simulated") {
      await finish("sent", { reason: "simulated" });
      return;
    }
    const problem = await fundingError(claim.amountKobo, claim.feeKobo);
    if (problem) { await finish("failed", { reason: problem }); return; }
    let recipientCode = claim.recipientCode;
    if (recipientCode === null) {
      const created = await paystack<{ recipient_code: string }>("/transferrecipient", {
        body: {
          type: "nuban",
          name: claim.accountName,
          account_number: claim.accountNumber,
          bank_code: claim.bankCode,
          currency: "NGN",
        },
      });
      if (!created.ok) {
        console.error(`Paystack refused the transfer recipient for payout ${claim.reference}: ${created.message}`);
        await finish("failed", { reason: `Bank account: ${created.message}` });
        return;
      }
      recipientCode = created.data.recipient_code;
      await ctx.runMutation(internal.payments.payouts.saveRecipient, {
        farmId: claim.farmId,
        bankCode: claim.bankCode,
        accountNumber: claim.accountNumber,
        recipientCode,
      });
    }
    const transfer = await paystack<{ transfer_code: string; status: string }>("/transfer", {
      body: {
        source: "balance",
        amount: claim.amountKobo,
        recipient: recipientCode,
        reference: claim.reference,
        currency: "NGN",
        reason: `Farmkeke payout ${claim.reference}`,
      },
    });
    if (!transfer.ok) {
      console.error(`Paystack refused payout ${claim.reference}: ${transfer.message}`);
      const uncertain = ![400,401,403,422].includes(transfer.status) || /duplicate|reference|already/i.test(transfer.message);
      if (uncertain) await finish("pending", { reason: "Awaiting verification from Paystack. Do not resend." });
      else await finish("failed", { reason: transfer.message });
      return;
    }
    // "success" now, or "pending"/"otp"/"queued" until the transfer.* webhook
    await finish(transfer.data.status === "success" ? "sent" : "pending", {
      transferCode: transfer.data.transfer_code,
      reason: transfer.data.status === "otp" ? "Approve this transfer in Paystack." : undefined,
    });
  },
});

async function markPayout(ctx: MutationCtx, payout: Doc<"payouts">, status: "sent" | "failed", reason?: string) {
  const now = Date.now();
  await ctx.db.patch("payouts", payout._id, {
    status,
    sending: false,
    sentAt: status === "sent" ? now : undefined,
    failureReason: status === "failed" ? (reason ?? "failed") : undefined,
  });
  for (const e of await payoutEntries(ctx, payout._id)) await setLedgerStatus(ctx, e, status === "sent" ? "done" : "failed");
  const farm = await ctx.db.get("farms", payout.farmId);
  if (farm === null) return;
  if (status === "sent") {
    await notify(ctx, {
      userId: farm.userId,
      side: "farm",
      kind: "payout_sent",
      title: `${naira(payout.amountKobo)} paid to your bank`,
      body: `Farmkeke sent ${naira(payout.amountKobo)} to ${payout.bankName} ••${payout.accountLast4}${payout.feeKobo ? `, after Paystack's ${naira(payout.feeKobo)} transfer fee` : ""}.`,
      href: "/earnings",
      smsTo: farm.phone,
    });
  } else {
    await notifyStaff(
      ctx,
      {
        kind: "payout_not_sent",
        title: `Payout to ${farm.name} failed`,
        body: `${naira(payout.amountKobo)} to ${payout.bankName} ••${payout.accountLast4} didn't go through: ${reason ?? "no reason given"}. Check the farm's bank details or your Paystack balance, then send it again.`,
        href: "/admin/money/payouts?show=sent",
      },
      "payouts.release",
    );
    // The money stays with Farmkeke; staff send it again
    await notify(ctx, {
      userId: farm.userId,
      side: "farm",
      kind: "payout_failed",
      title: "Your payout didn't go through",
      body: `We couldn't send ${naira(payout.amountKobo)} to ${payout.bankName} ••${payout.accountLast4}. Your money is safe with Farmkeke. Please check your payout account.`,
      href: "/farm/payout-account",
      smsTo: farm.phone,
    });
  }
}

export const finishSend = internalMutation({
  args: {
    payoutId: v.id("payouts"),
    status: v.union(v.literal("sent"), v.literal("pending"), v.literal("failed")),
    transferCode: v.optional(v.string()),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const payout = await ctx.db.get("payouts", args.payoutId);
    if (payout === null || payout.status !== "pending") return;
    if (args.status === "pending") {
      await ctx.db.patch("payouts", payout._id, {
        sending: false,
        transferCode: args.transferCode,
        failureReason: args.reason,
      });
      return;
    }
    if (args.transferCode) await ctx.db.patch("payouts", payout._id, { transferCode: args.transferCode });
    await markPayout(ctx, payout, args.status, args.reason === "simulated" ? undefined : args.reason);
  },
});

/** Paystack transfer.success / transfer.failed / transfer.reversed webhook events. */
export const settleTransfer = internalMutation({
  args: {
    event: v.string(),
    reference: v.string(),
    status: v.optional(v.string()),
    transferCode: v.optional(v.string()),
    amountKobo: v.optional(v.number()),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const payout = await ctx.db
      .query("payouts")
      .withIndex("by_reference", (q) => q.eq("reference", args.reference))
      .unique();
    if (payout === null) {
      await ctx.db.insert("unmatchedPaymentEvents", {
        event: args.event,
        reference: args.reference,
        amountKobo: args.amountKobo,
        status: args.status,
      });
      return;
    }
    if ((args.amountKobo !== undefined && args.amountKobo !== payout.amountKobo) ||
        (args.transferCode && payout.transferCode && args.transferCode !== payout.transferCode)) return;
    if (payout.status === "failed" || (payout.status === "sent" && args.event !== "transfer.reversed")) return;
    if (args.event === "transfer.success") {
      if (payout.status !== "sent") await markPayout(ctx, payout, "sent");
    } else if (args.event === "transfer.failed" || args.event === "transfer.reversed") {
      // A reversal after "sent" means the money came back: staff send it again
      await markPayout(ctx, payout, "failed", args.reason ?? args.event);
    }
  },
});
