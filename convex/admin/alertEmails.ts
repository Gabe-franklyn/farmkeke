// My account, "Email alerts": which critical alerts this staff member gets by
// email (lib/staffAlerts.ts, decided by their role), turning them off or on,
// and a test email to check they arrive.
import { v } from "convex/values";
import { internal } from "../_generated/api";
import { mutation, query } from "../_generated/server";
import { requireStaffContext } from "../lib/auth";
import { hitLimit } from "../lib/rateLimit";
import { CRITICAL_ALERTS } from "../lib/staffAlerts";

export const mine = query({
  args: {},
  handler: async (ctx) => {
    const { member, role, permissions } = await requireStaffContext(ctx, null);
    return {
      on: member.alertEmails !== false,
      email: member.email,
      role: role.name,
      alerts: Object.values(CRITICAL_ALERTS)
        .filter((a) => permissions.has(a.permission))
        .map((a) => a.label),
    };
  },
});

export const set = mutation({
  args: { on: v.boolean() },
  handler: async (ctx, args) => {
    const { member } = await requireStaffContext(ctx, null);
    await ctx.db.patch("staffMembers", member._id, { alertEmails: args.on ? undefined : false });
    return null;
  },
});

/** A sample alert to the member's own email (a few an hour). */
export const sendTest = mutation({
  args: {},
  handler: async (ctx) => {
    const { user, member } = await requireStaffContext(ctx, null);
    await hitLimit(ctx, `alert-test:${user._id}`, 5, 3_600_000);
    const notificationId = await ctx.db.insert("notifications", {
      userId: user._id,
      side: "staff",
      kind: "alert_test",
      title: "Test alert",
      body: "This is a test. Critical alerts for your role will arrive at this address like this one.",
      href: "/admin/account",
    });
    await ctx.scheduler.runAfter(0, internal.notifications.staffAlerts.sendOne, { notificationId, to: member.email, name: member.name, force: true });
    return { email: member.email };
  },
});
