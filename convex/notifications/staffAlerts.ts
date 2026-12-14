// Critical staff alerts by email (lib/staffAlerts.ts). lib/notify.ts
// notifyStaff schedules these: sendOne for the first alert of a kind, and
// sendFollowUp at the end of the 15-minute window for anything more that came
// in. A failed email never fails the alert itself: the alert is always in the
// portal's Alerts.
import { v } from "convex/values";
import { internal } from "../_generated/api";
import type { Doc } from "../_generated/dataModel";
import { env, internalAction, internalMutation, internalQuery, type QueryCtx } from "../_generated/server";
import { sendEmail } from "../lib/email";
import { staffAlertDigestEmail, staffAlertEmail, type Email } from "../lib/emails";
import { criticalAlert } from "../lib/staffAlerts";

const emailOn = () => Boolean(env.AUTH_RESEND_KEY) || env.AUTH_DEV_LOG_EMAILS === "true";

async function emailQuietly(email: Email) {
  if (!emailOn()) return;
  try {
    await sendEmail(email);
  } catch (error) {
    console.error("Alert email not sent", email.subject, error instanceof Error ? error.message : error);
  }
}

/** The member's role name, and whether they still get alert emails (they may have been removed or turned them off). */
async function recipient(ctx: QueryCtx, userId: Doc<"users">["_id"], force = false) {
  const member = await ctx.db
    .query("staffMembers")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .unique();
  if (member === null || member.status !== "approved" || (member.alertEmails === false && !force)) return null;
  const role = member.roleId ? await ctx.db.get("staffRoles", member.roleId) : null;
  return { role: role?.name ?? "Staff" };
}

export const oneData = internalQuery({
  args: { notificationId: v.id("notifications"), force: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const n = await ctx.db.get("notifications", args.notificationId);
    if (n === null) return null;
    const who = await recipient(ctx, n.userId, args.force === true);
    if (who === null) return null;
    return { ...who, kind: n.kind, title: n.title, body: n.body, href: n.href, at: n._creationTime };
  },
});

export const sendOne = internalAction({
  // force: the test email from My account, sent even with alert emails off
  args: { notificationId: v.id("notifications"), to: v.string(), name: v.string(), force: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const data = await ctx.runQuery(internal.notifications.staffAlerts.oneData, { notificationId: args.notificationId, force: args.force });
    if (data === null) return null;
    await emailQuietly(
      staffAlertEmail({
        to: args.to,
        name: args.name,
        role: data.role,
        label: criticalAlert(data.kind)?.label ?? (data.kind === "alert_test" ? "Test" : "Alert"),
        title: data.title,
        body: data.body,
        href: data.href,
        at: data.at,
      }),
    );
    return null;
  },
});

/** What came in since the last email, and marks the follow-up done. */
export const takeFollowUp = internalMutation({
  args: { userId: v.id("users"), kind: v.string(), since: v.number() },
  handler: async (ctx, args) => {
    const key = `staffmail:${args.userId}:${args.kind}`;
    const row = await ctx.db
      .query("notificationThrottles")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique();
    const recent = await ctx.db
      .query("notifications")
      .withIndex("by_userId_and_side", (q) => q.eq("userId", args.userId).eq("side", "staff").gt("_creationTime", args.since))
      .order("desc")
      .take(500);
    const items = recent.filter((n) => n.kind === args.kind);
    if (row !== null) {
      await ctx.db.patch("notificationThrottles", row._id, {
        followUpAt: undefined,
        ...(items.length > 0 ? { lastAt: items[0]!._creationTime } : {}),
      });
    }
    const who = await recipient(ctx, args.userId);
    if (who === null || items.length === 0) return null;
    return {
      role: who.role,
      count: items.length,
      href: items[0]!.href,
      items: items.slice(0, 8).map((n) => ({ title: n.title, body: n.body, at: n._creationTime })),
    };
  },
});

export const sendFollowUp = internalAction({
  args: { userId: v.id("users"), kind: v.string(), since: v.number(), to: v.string(), name: v.string() },
  handler: async (ctx, args) => {
    const data = await ctx.runMutation(internal.notifications.staffAlerts.takeFollowUp, {
      userId: args.userId,
      kind: args.kind,
      since: args.since,
    });
    if (data === null) return null;
    await emailQuietly(
      staffAlertDigestEmail({
        to: args.to,
        name: args.name,
        role: data.role,
        label: criticalAlert(args.kind)?.label ?? "Alerts",
        count: data.count,
        items: data.items,
        href: data.count === 1 ? data.href : "/admin/alerts",
      }),
    );
    return null;
  },
});
