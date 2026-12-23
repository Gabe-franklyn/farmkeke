// A-90 Text messages: every text and code call sent through Termii, newest
// first, with whether the network delivered it (convex/texts.ts). Sign-up
// codes are listed without the code.
import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import type { Doc } from "../_generated/dataModel";
import { internal } from "../_generated/api";
import { action, internalQuery, query } from "../_generated/server";
import { requireStaff } from "../lib/auth";
import { readTermiiBalance, type TermiiBalance } from "../lib/sms";

const VIEW: ("support.view" | "platform.manage")[] = ["support.view", "platform.manage"];

export const checkBalanceAccess = internalQuery({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    await requireStaff(ctx, ["platform.manage", "money.view"]);
    return null;
  },
});

export const balance = action({
  args: {},
  returns: v.union(
    v.object({ status: v.literal("ok"), balance: v.number(), currency: v.string(), checkedAt: v.number() }),
    v.object({ status: v.union(v.literal("unconfigured"), v.literal("unauthorised"), v.literal("unavailable")) }),
  ),
  handler: async (ctx): Promise<TermiiBalance> => {
    await ctx.runQuery(internal.admin.texts.checkBalanceAccess, {});
    return readTermiiBalance();
  },
});

// Translate both historical and new workspace errors without exposing workspace IDs.
function deliveryError(error?: string) {
  if (error && /^Termii 422: Route not configured for workspace/i.test(error) &&
      /country=NG\s+channel=SMS\s+route=DND\b/i.test(error)) {
    return "Termii 422: Ask Termii support to enable the Nigerian DND (transactional SMS) route for this workspace.";
  }
  return error ?? null;
}

const textView = (t: Doc<"smsLog">) => ({
  id: t._id,
  at: t._creationTime,
  to: t.to,
  body: t.body,
  kind: t.kind ?? "notification",
  channel: t.channel ?? "sms",
  // recorded: Termii wasn't set up, so nothing went out
  sent: t.status,
  delivery: t.delivery ?? null,
  deliveryStatus: t.deliveryStatus ?? null,
  deliveryAt: t.deliveryAt ?? null,
  error: deliveryError(t.error),
});

export const list = query({
  args: {
    paginationOpts: paginationOptsValidator,
    delivery: v.optional(v.union(v.literal("pending"), v.literal("delivered"), v.literal("failed"))),
  },
  handler: async (ctx, args) => {
    await requireStaff(ctx, VIEW);
    const delivery = args.delivery;
    const result =
      delivery === undefined
        ? await ctx.db.query("smsLog").order("desc").paginate(args.paginationOpts)
        : await ctx.db
            .query("smsLog")
            .withIndex("by_delivery", (q) => q.eq("delivery", delivery))
            .order("desc")
            .paginate(args.paginationOpts);
    return { ...result, page: result.page.map(textView) };
  },
});

/** Counts since a time (the page passes 24 hours ago), up to 1,000 texts. */
export const summary = query({
  args: { since: v.number() },
  handler: async (ctx, args) => {
    await requireStaff(ctx, VIEW);
    const rows = await ctx.db
      .query("smsLog")
      .withIndex("by_creation_time", (q) => q.gt("_creationTime", args.since))
      .take(1000);
    const count = { total: rows.length, delivered: 0, failed: 0, pending: 0, notSent: 0, calls: 0 };
    for (const r of rows) {
      if (r.channel === "voice") count.calls += 1;
      if (r.status === "failed") count.notSent += 1;
      else if (r.delivery === "delivered") count.delivered += 1;
      else if (r.delivery === "failed") count.failed += 1;
      else if (r.delivery === "pending") count.pending += 1;
    }
    return { ...count, capped: rows.length === 1000 };
  },
});
