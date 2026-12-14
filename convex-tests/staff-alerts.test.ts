// Critical staff alerts by email (lib/staffAlerts.ts): only staff whose role
// handles the alert get it, one email per kind per 15 minutes with a
// follow-up for the rest, an off switch and a test email on My account, and
// the alerts that come from real events (texts failing). Resend is mocked.
import { convexTest } from "convex-test";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api, internal } from "../convex/_generated/api";
import { notifyStaff } from "../convex/lib/notify";
import schema from "../convex/schema";
import { modules } from "./modules";
import { grantStaff } from "./staff";

beforeEach(() => {
  vi.useFakeTimers();
  process.env.AUTH_RESEND_KEY = "re_test";
  process.env.ADMIN_URL = "https://farmkeke.com/ops-secret";
});
afterEach(() => {
  delete process.env.AUTH_RESEND_KEY;
  delete process.env.ADMIN_URL;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

type T = ReturnType<typeof convexTest>;
type U = { id: any; sessionId: any };
type Mail = { to: string[]; subject: string; html: string; text: string };

function mailbox() {
  const sent: Mail[] = [];
  vi.stubGlobal("fetch", async (url: string, init: any) => {
    if (String(url).includes("resend")) sent.push(JSON.parse(init.body));
    return new Response(JSON.stringify({ id: "x" }));
  });
  const to = (address: string) => sent.filter((m) => m.to[0] === address).map((m) => m.subject);
  return { sent, to, clear: () => (sent.length = 0) };
}

const flush = (t: T) => t.finishAllScheduledFunctions(() => vi.advanceTimersByTime(1));
const as = (t: T, u: U) => t.withIdentity({ subject: `${u.id}|${u.sessionId}`, tokenIdentifier: `test|${u.id}` });

async function seed(t: T) {
  await t.mutation(internal.admin.setup.ensureRoles, {});
  return await t.run(async (ctx) => {
    const staff = async (name: string, email: string, role: string) => {
      const id = await ctx.db.insert("users", { name, email } as any);
      const sessionId = await ctx.db.insert("authSessions", { userId: id, expirationTime: Date.now() + 1e10 });
      await grantStaff(ctx, { id, sessionId }, role);
      return { id, sessionId };
    };
    return {
      founder: await staff("Femi Founder", "femi@farmkeke.com", "founder"),
      cofounder: await staff("Chi Cofounder", "chi@farmkeke.com", "founder"),
      finance: await staff("Funmi Finance", "funmi@farmkeke.com", "finance"),
      support: await staff("Sue Support", "sue@farmkeke.com", "support"),
      dispatch: await staff("Dayo Dispatch", "dayo@farmkeke.com", "dispatch"),
    };
  });
}

const alert = (t: T, kind: string, title: string, permission: any = "disputes.manage") =>
  t.run(async (ctx) => {
    await notifyStaff(ctx, { kind, title, body: `${title} body`, href: "/admin/money/refunds" }, permission);
  });

test("critical alerts are emailed only to roles that handle them; others stay in Alerts", async () => {
  const mail = mailbox();
  const t = convexTest(schema, modules);
  const s = await seed(t);

  await alert(t, "refund_failed", "Refund failed for order FK-1", "money.manage");
  await flush(t);
  // Both founders and Finance (money.manage); not Support or Dispatch
  expect(mail.sent.map((m) => m.to[0]).sort()).toEqual(["chi@farmkeke.com", "femi@farmkeke.com", "funmi@farmkeke.com"]);
  const email = mail.sent[0]!;
  expect(email.subject).toBe("Farmkeke alert: Refund failed for order FK-1");
  expect(email.html).toContain("https://farmkeke.com/ops-secret/money/refunds");
  expect(email.text).toContain("Refunds that failed");

  // A report: Support handles those, Finance doesn't
  mail.clear();
  await alert(t, "content_report", "Message reported on order FK-2");
  await flush(t);
  expect(mail.sent.map((m) => m.to[0]).sort()).toEqual(["chi@farmkeke.com", "femi@farmkeke.com", "sue@farmkeke.com"]);

  // Deliveries to price: Dispatch
  mail.clear();
  await alert(t, "delivery_to_price", "Price the delivery for FK-3", "dispatch.manage");
  await flush(t);
  expect(mail.to("dayo@farmkeke.com")).toEqual(["Farmkeke alert: Price the delivery for FK-3"]);
  expect(mail.to("sue@farmkeke.com")).toEqual([]);

  // Not critical: in Alerts only
  mail.clear();
  await alert(t, "dispute_reply_overdue", "Farm reply overdue: P-1");
  await flush(t);
  expect(mail.sent).toEqual([]);
  const inApp = await t.run(async (ctx) => (await ctx.db.query("notifications").collect()).filter((n) => n.kind === "dispute_reply_overdue"));
  expect(inApp.length).toBeGreaterThan(0);

  // Staff applications keep their own email (with the applicant's details), not a second one
  await alert(t, "staff_application", "New staff application: Amaka", "staff.manage");
  await flush(t);
  expect(mail.sent).toEqual([]);
});

test("a burst is one email now and one follow-up 15 minutes later; off switch; test email; My account list", async () => {
  const mail = mailbox();
  const t = convexTest(schema, modules);
  const s = await seed(t);

  await alert(t, "payment_problem", "A payment matched no order", "money.manage");
  await flush(t);
  expect(mail.to("funmi@farmkeke.com")).toEqual(["Farmkeke alert: A payment matched no order"]);
  mail.clear();

  vi.advanceTimersByTime(60_000);
  for (const n of [2, 3, 4]) await alert(t, "payment_problem", `Mismatch ${n}`, "money.manage");
  // Nothing more until the window ends
  await t.finishInProgressScheduledFunctions();
  expect(mail.to("funmi@farmkeke.com")).toEqual([]);
  vi.advanceTimersByTime(15 * 60_000);
  await flush(t);
  expect(mail.to("funmi@farmkeke.com")).toEqual(["Farmkeke alert: 3 more · Payments that don't match an order"]);
  const digest = mail.sent.find((m) => m.to[0] === "funmi@farmkeke.com")!;
  expect(digest.text).toContain("Mismatch 2");
  expect(digest.text).toContain("Mismatch 4");
  expect(digest.html).toContain("https://farmkeke.com/ops-secret/alerts");

  // After a quiet window, the next one goes straight away again
  mail.clear();
  vi.advanceTimersByTime(16 * 60_000);
  await alert(t, "payment_problem", "Mismatch 5", "money.manage");
  await flush(t);
  expect(mail.to("funmi@farmkeke.com")).toEqual(["Farmkeke alert: Mismatch 5"]);

  // Finance turns alert emails off: the alert still arrives in the portal
  const finance = as(t, s.finance);
  expect(await finance.query(api.admin.alertEmails.mine, {})).toMatchObject({
    on: true,
    email: "funmi@farmkeke.com",
    role: "Finance",
    alerts: expect.arrayContaining(["Refunds that failed", "Farm payouts that failed", "Payments that don't match an order"]),
  });
  expect((await finance.query(api.admin.alertEmails.mine, {})).alerts).not.toContain("New staff sign-ups");
  await finance.mutation(api.admin.alertEmails.set, { on: false });
  mail.clear();
  vi.advanceTimersByTime(16 * 60_000);
  await alert(t, "refund_failed", "Refund failed for FK-9", "money.manage");
  await flush(t);
  expect(mail.to("funmi@farmkeke.com")).toEqual([]);
  expect(mail.to("femi@farmkeke.com")).toEqual(["Farmkeke alert: Refund failed for FK-9"]);

  // The test email arrives even with alerts off
  mail.clear();
  expect(await finance.mutation(api.admin.alertEmails.sendTest, {})).toEqual({ email: "funmi@farmkeke.com" });
  await flush(t);
  expect(mail.to("funmi@farmkeke.com")).toEqual(["Farmkeke alert: Test alert"]);
  await finance.mutation(api.admin.alertEmails.set, { on: true });
  expect((await finance.query(api.admin.alertEmails.mine, {})).on).toBe(true);

  // The Founder's list has everything
  expect((await as(t, s.founder).query(api.admin.alertEmails.mine, {})).alerts).toHaveLength(12);
  // Not staff: refused
  await expect(t.query(api.admin.alertEmails.mine, {})).rejects.toThrow();
});

test("texts failing: Termii refusing or not delivering alerts staff at most once an hour; staff tests don't", async () => {
  const mail = mailbox();
  const t = convexTest(schema, modules);
  await seed(t);
  const failures = () => t.run(async (ctx) => (await ctx.db.query("notifications").collect()).filter((n) => n.kind === "sms_failing" && n.side === "staff"));

  await t.mutation(internal.notifications.store.logSms, { to: "+2348030000001", body: "x", status: "failed", error: "Termii 401: Invalid API key", kind: "test" });
  expect(await failures()).toEqual([]);

  await t.mutation(internal.notifications.store.logSms, { to: "+2348030000001", body: "x", status: "failed", error: "Termii 401: Invalid API key", kind: "notification" });
  const first = await failures();
  // Founders only (platform.manage)
  expect(first.length).toBe(2);
  expect(first[0]).toMatchObject({ title: "Termii didn't send a text", href: "/admin/texts" });
  expect(first[0]!.body).toContain("Termii 401: Invalid API key");
  expect(first[0]!.body).not.toContain("+2348030000001");
  await flush(t);
  expect(mail.to("femi@farmkeke.com")).toEqual(["Farmkeke alert: Termii didn't send a text"]);
  expect(mail.to("sue@farmkeke.com")).toEqual([]);

  // More failures within the hour: no new alert
  await t.mutation(internal.notifications.store.logSms, { to: "+2348030000002", body: "x", status: "failed", error: "Termii 500", kind: "notification" });
  expect((await failures()).length).toBe(2);

  // An hour later a delivery report saying it never arrived alerts again
  vi.advanceTimersByTime(61 * 60_000);
  await t.mutation(internal.notifications.store.logSms, { to: "+2348030000003", body: "x", status: "sent", providerReference: "msg-1", kind: "notification" });
  await t.mutation(internal.texts.recordDelivery, { reference: "msg-1", status: "DND Active on Phone Number" });
  const after = await failures();
  expect(after.length).toBe(4);
  expect(after.some((n) => n.title === "A text wasn't delivered")).toBe(true);
});
