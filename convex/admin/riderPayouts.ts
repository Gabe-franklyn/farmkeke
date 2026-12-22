import { paginationOptsValidator, paginationResultValidator } from "convex/server";
import { ConvexError, v } from "convex/values";
import type { Doc, Id } from "../_generated/dataModel";
import { internal } from "../_generated/api";
import { mutation, query, type QueryCtx } from "../_generated/server";
import { requireStaff } from "../lib/auth";
import { nextCounter } from "../lib/counters";
import { writeAudit } from "../lib/audit";
import { dutyKobo, paymentsHealth } from "../lib/paystack";
import { afterTransferFee, paystackTransferFee } from "../lib/payouts";

function eligible(o: Doc<"orders">) {
  return (
    o.fulfilment === "delivery" &&
    o.paidAt !== undefined &&
    o.heldAt !== undefined &&
    o.deliveryPricedAt !== undefined &&
    o.deliveryFeeKobo > 0 &&
    o.riderId !== undefined &&
    o.status !== "cancelled" &&
    (o.escrow === "held" || o.escrow === "released")
  );
}
async function stage(ctx: QueryCtx, o: Doc<"orders">) {
  if (o.escrowHold || o.status === "disputed") return "Review";
  if (o.disputeId) {
    const dispute = await ctx.db.get("disputes", o.disputeId);
    if (dispute?.status !== "resolved" || dispute.reason === "not_received" || dispute.outcome === "refunded") return "Review";
  }
  if (!o.deliveredAt || (o.status !== "delivered" && o.status !== "completed")) return "In transit";
  if (!o.confirmedAt) return "Awaiting confirmation";
  const refunds = await ctx.db
    .query("refunds")
    .withIndex("by_orderId", (q) => q.eq("orderId", o._id))
    .take(10);
  if (refunds.length === 10 || refunds.some((r) => r.kind === "full" || r.status !== "processed" || r.disputeId !== o.disputeId))
    return "Review";
  return "Ready";
}
function verified(r: Doc<"riders">) {
  return !!(
    r.active &&
    (!r.reviewStatus || r.reviewStatus === "approved") &&
    r.recipientCode &&
    r.bankVerifiedAt &&
    r.recipientMode === paymentsHealth().keyMode
  );
}
const line = v.object({ orderId: v.id("orders"), number: v.string(), fee: v.number(), date: v.number(), stage: v.string() });
const group = v.object({
  riderId: v.id("riders"),
  name: v.string(),
  bankName: v.string(),
  last4: v.string(),
  accountName: v.string(),
  verifiedAt: v.number(),
  orders: v.array(line),
});

export const queue = query({
  args: {},
  returns: v.object({
    groups: v.array(group),
    capped: v.boolean(),
    inFlight: v.number(),
    refunds: v.number(),
    failed: v.number(),
    processing: v.number(),
  }),
  handler: async (ctx) => {
    await requireStaff(ctx, "money.view");
    const orders = await ctx.db
      .query("orders")
      .withIndex("by_unpaid_delivery", (q) => q.eq("riderPayoutId", undefined).eq("fulfilment", "delivery").gt("paidAt", 0))
      .take(1001);
    const grouped = new Map<Id<"riders">, Doc<"orders">[]>();
    for (const o of orders.slice(0, 1000)) {
      if (!eligible(o)) continue;
      const list = grouped.get(o.riderId!) ?? [];
      list.push(o);
      grouped.set(o.riderId!, list);
    }
    const groups = [];
    for (const [riderId, rows] of grouped) {
      const r = await ctx.db.get("riders", riderId);
      groups.push({
        riderId,
        name: r?.name ?? "Unknown rider",
        bankName: r?.bankName ?? "",
        last4: r?.accountNumber?.slice(-4) ?? "",
        accountName: r?.accountName ?? "",
        verifiedAt: r && verified(r) ? r.bankVerifiedAt! : 0,
        orders: await Promise.all(
          rows.map(async (o) => ({
            orderId: o._id,
            number: o.number,
            fee: o.deliveryFeeKobo,
            date: o.deliveredAt ?? o.paidAt!,
            stage: await stage(ctx, o),
          })),
        ),
      });
    }
    let capped = orders.length > 1000;
    let refunds = 0,
      inFlight = 0,
      failed = 0,
      processing = 0;
    for (const status of ["queued", "processing", "sending", "failed"] as const) {
      const rows = await ctx.db
        .query("refunds")
        .withIndex("by_status", (q) => q.eq("status", status))
        .take(501);
      if (rows.length > 500) capped = true;
      for (const r of rows) refunds += r.amountKobo;
    }
    // Count outstanding transfers even after an order leaves the ready queue.
    for (const status of ["pending", "failed", "reversed"] as const) {
      const riders = await ctx.db
        .query("riderPayouts")
        .withIndex("by_status", (q) => q.eq("status", status))
        .take(501);
      const farms =
        status === "reversed"
          ? []
          : await ctx.db
              .query("payouts")
              .withIndex("by_status", (q) => q.eq("status", status))
              .take(501);
      if (riders.length > 500 || farms.length > 500) capped = true;
      for (const r of [...farms, ...riders]) {
        const due = r.amountKobo + (r.feeKobo ?? 0) + dutyKobo(r.amountKobo);
        inFlight += due;
        if (status === "pending") processing += due;
        else failed += due;
      }
    }
    return { groups, capped, refunds, inFlight, failed, processing };
  },
});

const receipt = v.object({
  _id: v.id("riderPayouts"),
  riderId: v.id("riders"),
  name: v.string(),
  reference: v.string(),
  status: v.string(),
  grossKobo: v.number(),
  amountKobo: v.number(),
  feeKobo: v.number(),
  bank: v.string(),
  createdAt: v.number(),
  sentAt: v.union(v.number(), v.null()),
  numbers: v.array(v.string()),
  failure: v.string(),
  staff: v.string(),
  mode: v.string(),
  verifiedAt: v.number(),
  destination: v.string(),
});
export const history = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(receipt),
  handler: async (ctx, args) => {
    await requireStaff(ctx, "money.view");
    const result = await ctx.db.query("riderPayouts").order("desc").paginate(args.paginationOpts);
    const page = await Promise.all(
      result.page.map(async (p) => {
        const rider = await ctx.db.get("riders", p.riderId);
        return {
          _id: p._id,
          riderId: p.riderId,
          name: p.riderName,
          reference: p.reference,
          status: p.status,
          grossKobo: p.grossKobo,
          amountKobo: p.amountKobo,
          feeKobo: p.feeKobo,
          bank: p.bankName + " ••" + p.accountLast4 + " · " + p.accountName,
          mode: p.mode,
          createdAt: p._creationTime,
          sentAt: p.sentAt ?? null,
          numbers: p.orders.map((o) => o.number),
          failure: p.failureReason ?? "",
          staff: (await ctx.db.get("users", p.releasedBy))?.name ?? "Staff",
          verifiedAt: rider && verified(rider) ? rider.bankVerifiedAt! : 0,
          destination: rider?.bankName + " ••" + rider?.accountNumber?.slice(-4) + " · " + rider?.accountName,
        };
      }),
    );
    return { ...result, page };
  },
});

async function checkOrders(ctx: QueryCtx, riderId: Id<"riders">, ids: Id<"orders">[], existing?: Id<"riderPayouts">) {
  if (!ids.length || ids.length > 100 || new Set(ids).size !== ids.length) throw new ConvexError({ code: "NO_ORDERS" });
  const orders = [];
  for (const id of ids) {
    const o = await ctx.db.get("orders", id);
    if (!o || o.riderId !== riderId || o.riderPayoutId !== existing || !eligible(o) || (await stage(ctx, o)) !== "Ready")
      throw new ConvexError({ code: "NOT_READY" });
    orders.push({ orderId: id, number: o.number, fee: o.deliveryFeeKobo });
  }
  return orders;
}

export const release = mutation({
  args: {
    riderId: v.id("riders"),
    orderIds: v.array(v.id("orders")),
    grossKobo: v.number(),
    netKobo: v.number(),
    verifiedAt: v.number(),
    retryId: v.optional(v.id("riderPayouts")),
    reason: v.optional(v.string()),
  },
  returns: v.string(),
  handler: async (ctx, args) => {
    const staff = await requireStaff(ctx, "payouts.release");
    const rider = await ctx.db.get("riders", args.riderId);
    if (!rider || !verified(rider) || rider.bankVerifiedAt !== args.verifiedAt) throw new ConvexError({ code: "REVERIFY_BANK" });
    const prior = args.retryId ? await ctx.db.get("riderPayouts", args.retryId) : null;
    if (
      args.retryId &&
      (!prior ||
        prior.riderId !== rider._id ||
        !["failed", "reversed"].includes(prior.status) ||
        prior.mode !== rider.recipientMode ||
        !args.reason?.trim())
    )
      throw new ConvexError({ code: "WRONG_STATUS" });
    const orders = await checkOrders(ctx, rider._id, prior ? prior.orders.map((o) => o.orderId) : args.orderIds, args.retryId);
    const grossKobo = orders.reduce((sum, o) => sum + o.fee, 0);
    const { feeKobo, amountKobo } = afterTransferFee(grossKobo);
    if (args.netKobo !== amountKobo || args.grossKobo !== grossKobo || amountKobo <= 0 || paystackTransferFee(amountKobo) !== feeKobo)
      throw new ConvexError({ code: "INVALID_AMOUNT", message: "Try a different group of deliveries." });
    const reference = "fkr-" + (await nextCounter(ctx, "riderPayout", 100000000000));
    const record = {
      riderId: rider._id,
      riderName: rider.name,
      releasedBy: staff._id,
      reference,
      status: "pending" as const,
      orders,
      grossKobo,
      feeKobo,
      amountKobo,
      accountName: rider.accountName!,
      bankName: rider.bankName!,
      accountLast4: rider.accountNumber!.slice(-4),
      recipientCode: rider.recipientCode!,
      mode: rider.recipientMode!,
      attempts: (prior?.attempts ?? 0) + 1,
    };
    const id = prior ? prior._id : await ctx.db.insert("riderPayouts", record);
    if (prior) await ctx.db.replace("riderPayouts", id, record);
    for (const o of orders) await ctx.db.patch("orders", o.orderId, { riderPayoutId: id });
    await writeAudit(ctx, {
      actorId: staff._id,
      action: prior ? "rider.payout.retry" : "rider.payout.release",
      targetTable: "riderPayouts",
      targetId: id,
      reason: args.reason || "Confirmed delivery payout",
      details: {
        reference,
        previous: prior?.reference,
        previousStatus: prior?.status,
        previousFailure: prior?.failureReason,
        grossKobo,
        feeKobo,
        amountKobo,
        orders: orders.map((o) => o.number),
        last4: record.accountLast4,
      },
    });
    await ctx.scheduler.runAfter(0, internal.payments.riderTransfers.send, { reference });
    return reference;
  },
});
