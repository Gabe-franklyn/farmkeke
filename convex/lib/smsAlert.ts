// Staff hear when texts fail (critical alert "sms_failing", emailed to staff
// with platform.manage): Termii refused a text, or its delivery report says
// the phone never got it. At most one alert an hour, so a Termii outage or a
// run of DND numbers doesn't flood Alerts; Text messages shows every one.
import type { MutationCtx } from "../_generated/server";
import { notifyStaff } from "./notify";

const HOUR = 3_600_000;

export async function alertSmsFailure(ctx: MutationCtx, p: { to: string; why: string; stage: "send" | "delivery" }) {
  const key = "staff:sms_failing";
  const row = await ctx.db
    .query("notificationThrottles")
    .withIndex("by_key", (q) => q.eq("key", key))
    .unique();
  const now = Date.now();
  if (row !== null && now - row.lastAt < HOUR) return;
  if (row === null) await ctx.db.insert("notificationThrottles", { key, lastAt: now });
  else await ctx.db.patch("notificationThrottles", row._id, { lastAt: now });
  const masked = p.to.length > 6 ? `${p.to.slice(0, -6)}••••${p.to.slice(-2)}` : p.to;
  await notifyStaff(
    ctx,
    {
      kind: "sms_failing",
      title: p.stage === "send" ? "Termii didn't send a text" : "A text wasn't delivered",
      body: `${p.stage === "send" ? "Termii refused" : "The network didn't deliver"} a text to ${masked}: ${p.why.slice(0, 200)}. Check Text messages for others; this alert repeats at most once an hour.`,
      href: "/admin/texts",
    },
    "platform.manage",
  );
}
