import { ConvexError, v } from "convex/values";
import { internal } from "../_generated/api";
import { action, internalAction, internalMutation, internalQuery, type QueryCtx } from "../_generated/server";
import { requireStaff } from "../lib/auth";
import { availableNgn, fundingError, paymentsHealth, paystack } from "../lib/paystack";

const ref = { reference: v.string() };
const lookup = (ctx: QueryCtx, reference: string) =>
  ctx.db
    .query("riderPayouts")
    .withIndex("by_reference", (q) => q.eq("reference", reference))
    .unique();

export const allowBalance = internalQuery({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    await requireStaff(ctx, "money.view");
    return null;
  },
});

export const balance = action({
  args: {},
  returns: v.object({ amount: v.union(v.null(), v.number()), mode: v.string() }),
  handler: async (ctx) => {
    await ctx.runQuery(internal.payments.riderTransfers.allowBalance, {});
    return { amount: await availableNgn(), mode: paymentsHealth().keyMode };
  },
});

const claim = v.object({ recipient: v.string(), amount: v.number(), fee: v.number() });
export const begin = internalMutation({
  args: ref,
  returns: v.union(v.null(), claim),
  handler: async (ctx, { reference }) => {
    const p = await lookup(ctx, reference);
    if (!p || p.status !== "pending" || p.startedAt !== undefined) return null;
    const rider = await ctx.db.get("riders", p.riderId);
    if (p.mode !== paymentsHealth().keyMode || !rider?.active || rider.recipientCode !== p.recipientCode) {
      await ctx.db.patch("riderPayouts", p._id, {
        status: "failed",
        failureReason: "Check the rider’s bank account and payout settings.",
      });
      return null;
    }
    await ctx.db.patch("riderPayouts", p._id, { startedAt: Date.now() });
    return { recipient: p.recipientCode, amount: p.amountKobo, fee: p.feeKobo };
  },
});

export const settle = internalMutation({
  args: {
    ...ref,
    event: v.string(),
    transferCode: v.optional(v.string()),
    amountKobo: v.optional(v.number()),
    reason: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const p = await lookup(ctx, args.reference);
    if (
      !p ||
      (args.amountKobo !== undefined && p.amountKobo !== args.amountKobo) ||
      (args.transferCode && p.transferCode && p.transferCode !== args.transferCode)
    )
      return null;
    const status =
      args.event === "transfer.success"
        ? "sent"
        : args.event === "transfer.reversed"
          ? "reversed"
          : args.event === "transfer.failed"
            ? "failed"
            : "pending";
    if (p.status !== "pending" && !(p.status === "sent" && status === "reversed")) return null;
    await ctx.db.patch("riderPayouts", p._id, {
      status,
      transferCode: args.transferCode ?? p.transferCode,
      sentAt: status === "sent" ? Date.now() : p.sentAt,
      failureReason: status === "sent" ? undefined : args.reason,
    });
    return null;
  },
});

type Transfer = { reference: string; amount: number; currency: string; status: string; transfer_code: string };
function outcome(reference: string, data: Transfer, amount: number) {
  const matches = data.reference === reference && data.amount === amount && data.currency === "NGN";
  const status = matches ? data.status : "unknown";
  return {
    reference,
    event: "transfer." + status,
    amountKobo: amount,
    transferCode: matches ? data.transfer_code : undefined,
    reason:
      status === "otp"
        ? "Approve this transfer in Paystack."
        : status === "unknown"
          ? "Check the transfer reference in Paystack before taking further action."
          : undefined,
  };
}

export const send = internalAction({
  args: ref,
  returns: v.null(),
  handler: async (ctx, { reference }) => {
    const api = internal.payments.riderTransfers;
    const payment: { recipient: string; amount: number; fee: number } | null = await ctx.runMutation(api.begin, { reference });
    if (!payment) return null;
    const problem = await fundingError(payment.amount, payment.fee);
    if (problem) {
      await ctx.runMutation(api.settle, { reference, event: "transfer.failed", reason: problem });
      return null;
    }
    const result = await paystack<Transfer>("/transfer", {
      body: {
        source: "balance",
        currency: "NGN",
        reference,
        recipient: payment.recipient,
        amount: payment.amount,
        reason: "Farmkeke rider " + reference,
      },
    });
    // An uncertain network response is never permission to send a second transfer.
    if (result.ok) await ctx.runMutation(api.settle, outcome(reference, result.data, payment.amount));
    else {
      const rejected = [400, 401, 403, 422].includes(result.status) && !/duplicate|reference|already/i.test(result.message);
      await ctx.runMutation(api.settle, {
        reference,
        event: rejected ? "transfer.failed" : "transfer.pending",
        reason: rejected ? result.message : "Awaiting verification from Paystack. Do not resend.",
      });
    }
    return null;
  },
});

export const pending = internalQuery({
  args: ref,
  returns: v.number(),
  handler: async (ctx, { reference }) => {
    await requireStaff(ctx, "payouts.release");
    if (!reference.startsWith("fkr-")) {
      const farm = await ctx.db
        .query("payouts")
        .withIndex("by_reference", (q) => q.eq("reference", reference))
        .unique();
      if (!farm || farm.status !== "pending" || farm.provider !== "paystack") throw new ConvexError({ code: "WRONG_STATUS" });
      return farm.amountKobo;
    }
    const p = await lookup(ctx, reference);
    if (!p || p.status !== "pending" || p.mode !== paymentsHealth().keyMode) throw new ConvexError({ code: "WRONG_STATUS" });
    return p.amountKobo;
  },
});

export const reconcile = action({
  args: ref,
  returns: v.string(),
  handler: async (ctx, { reference }): Promise<string> => {
    const amount: number = await ctx.runQuery(internal.payments.riderTransfers.pending, { reference });
    const result = await paystack<Transfer>("/transfer/verify/" + encodeURIComponent(reference));
    if (!result.ok) return "Paystack has not confirmed this transfer. Check the reference before taking further action.";
    const update = outcome(reference, result.data, amount);
    if (reference.startsWith("fkr-")) await ctx.runMutation(internal.payments.riderTransfers.settle, update);
    else await ctx.runMutation(internal.payments.payouts.settleTransfer, update);
    return update.reason ?? "Paystack status: " + result.data.status;
  },
});
