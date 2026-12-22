// App store review accounts (16 Dec 2026). Google Play and Apple reviewers
// need a farmer account they can sign in to, but a farmer account normally
// starts with a code texted to the phone and an approved application. This
// makes one directly: an account for the phone with the given PIN, and an
// approved farm in holiday mode, so shoppers never see it or order from it.
//
//   npx convex run --prod admin/reviewAccounts:createReviewFarmer "{phone:'07000000001', pin:'4826'}"
//
// Run it again to change the PIN. The PIN is an argument, never in the code.
import { ConvexError, v } from "convex/values";
import { internal } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import { internalAction, internalMutation } from "../_generated/server";
import { DEFAULT_COLLECTION_HOURS, DEFAULT_LEAD_TIME_HOURS } from "../lib/application";
import { pinProblem } from "../lib/phoneAuth";
import { normalizeNigerianPhone } from "../lib/phone";
import { PHONE_PROVIDER } from "../phoneAuth";

const NOTE = "App store review account. Not a real farm; keep it in holiday mode.";

export const createReviewFarmer = internalAction({
  args: {
    phone: v.string(),
    pin: v.string(),
    name: v.optional(v.string()),
    farmName: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<{ phone: string; farmId: Id<"farms"> }> => {
    const phone = normalizeNigerianPhone(args.phone);
    if (phone === null) throw new ConvexError("That isn't a Nigerian mobile number");
    const problem = pinProblem(args.pin);
    if (problem !== null) throw new ConvexError("Use 4 digits, not all the same and not a run like 1234");
    const secret = await ctx.runAction(internal.credentialHash.derive, { password: args.pin });
    const farmId: Id<"farms"> = await ctx.runMutation(internal.admin.reviewAccounts.writeReviewFarmer, {
      phone,
      secret,
      name: args.name?.trim() || "Play Review",
      farmName: args.farmName?.trim() || "Farmkeke Review Farm",
    });
    return { phone, farmId };
  },
});

export const writeReviewFarmer = internalMutation({
  args: { phone: v.string(), secret: v.string(), name: v.string(), farmName: v.string() },
  handler: async (ctx, args): Promise<Id<"farms">> => {
    const now = Date.now();
    const existing = await ctx.db
      .query("authAccounts")
      .withIndex("providerAndAccountId", (q) => q.eq("provider", PHONE_PROVIDER).eq("providerAccountId", args.phone))
      .unique();

    let userId: Id<"users">;
    if (existing !== null) {
      // Run again: a new PIN, unlocked
      userId = existing.userId;
      await ctx.db.patch("authAccounts", existing._id, { secret: args.secret });
      await ctx.db.patch("users", userId, { pinFailures: undefined, pinLockedAt: undefined });
    } else {
      const owners = await ctx.db
        .query("users")
        .withIndex("phone", (q) => q.eq("phone", args.phone))
        .take(1);
      if (owners.length > 0) throw new ConvexError("Someone already uses this phone number; choose another");
      userId = await ctx.db.insert("users", { name: args.name, phone: args.phone, phoneVerificationTime: now });
      await ctx.db.insert("authAccounts", {
        userId,
        provider: PHONE_PROVIDER,
        providerAccountId: args.phone,
        phoneVerified: args.phone,
        secret: args.secret,
      });
    }

    const farm = await ctx.db.query("farms").withIndex("by_userId", (q) => q.eq("userId", userId)).unique();
    if (farm !== null) return farm._id;

    const categoryIds = (await ctx.db.query("categories").take(2)).map((c) => c._id);
    const place = { state: "Lagos", lga: "Ikeja", address: "Review account, not a real farm" };
    const applicationId = await ctx.db.insert("farmerApplications", {
      userId,
      status: "approved",
      fullName: args.name,
      farmName: args.farmName,
      phone: args.phone,
      ...place,
      categoryIds,
      seasons: [],
      collectionHours: DEFAULT_COLLECTION_HOURS,
      termsAcceptedAt: now,
      submittedAt: now,
      decidedAt: now,
    });
    return await ctx.db.insert("farms", {
      userId,
      applicationId,
      name: args.farmName,
      phone: args.phone,
      description: NOTE,
      ...place,
      categoryIds,
      collectionAddress: place.address,
      collectionHours: DEFAULT_COLLECTION_HOURS,
      leadTimeHours: DEFAULT_LEAD_TIME_HOURS,
      openDays: [...new Set(DEFAULT_COLLECTION_HOURS.map((h) => h.day))].sort(),
      // Hidden from shoppers: holiday mode keeps the farm and its listings out of the shop
      holidayMode: true,
      // No payouts can be made: there's no real bank account
      bankCode: "000",
      bankName: "None (review account)",
      accountNumber: "0000000000",
      accountName: args.name,
      status: "active",
      trusted: false,
    });
  },
});
