// Critical staff alerts (14 Dec 2026): the alerts that also go out by email,
// so staff who aren't looking at the portal still hear about them. Each goes
// only to approved staff whose role has the permission below, so a Founder
// (every permission) gets them all, and Support, Finance or Dispatch staff
// get only what their role handles. Staff can turn the emails off on Admin,
// My account.
//
// Everything else notifyStaff sends stays in the portal's Alerts only.
// Staff applications are emailed separately, with the applicant's details
// (notifications/staff.ts, "new_application"); they're listed here so My
// account can show them, but notifyStaff doesn't email them a second time.
import type { Permission } from "./permissions";

export type CriticalAlert = {
  /** What the email list on My account calls it */
  label: string;
  /** Who gets it: approved staff whose role has this permission */
  permission: Permission;
  /** Emailed by its own flow, not by notifyStaff */
  ownEmail?: true;
};

export const CRITICAL_ALERTS: Record<string, CriticalAlert> = {
  staff_application: { label: "New staff sign-ups", permission: "staff.manage", ownEmail: true },
  staff_application_updated: { label: "Staff applications updated", permission: "staff.manage", ownEmail: true },
  farmer_application: { label: "New farmer applications", permission: "farmers.approve" },
  sms_failing: { label: "Text messages not sending or not delivered", permission: "platform.manage" },
  sms_codes_spike: { label: "Unusually many sign-up codes", permission: "platform.manage" },
  payout_not_sent: { label: "Farm payouts that failed", permission: "payouts.release" },
  refund_failed: { label: "Refunds that failed", permission: "money.manage" },
  payment_problem: { label: "Payments that don't match an order", permission: "money.manage" },
  dispute_opened: { label: "Problems reported by shoppers", permission: "disputes.manage" },
  content_report: { label: "Reports of messages, reviews and people", permission: "support.manage" },
  order_not_sent: { label: "Paid orders never sent out", permission: "dispatch.manage" },
  delivery_to_price: { label: "Deliveries waiting for a price", permission: "dispatch.manage" },
};

export const criticalAlert = (kind: string): CriticalAlert | undefined => CRITICAL_ALERTS[kind];

// One email per kind per person in this window; anything more in it is
// summed up in one follow-up email when it ends
export const ALERT_EMAIL_WINDOW_MS = 15 * 60_000;
