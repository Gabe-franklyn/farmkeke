// App store review farmer (16 Dec 2026): signs in with phone and PIN, no text,
// and its farm stays out of the shop.
import { convexTest } from "convex-test";
import { Scrypt } from "lucia";
import { expect, test } from "vitest";
import { api, internal } from "../convex/_generated/api";
import schema from "../convex/schema";
import { modules } from "./modules";

test("makes a farmer who can sign in with the PIN, hidden from shoppers", async () => {
  const t = convexTest(schema, modules);
  await t.run(async (ctx) => {
    await ctx.db.insert("categories", { name: "Vegetables", slug: "vegetables", illustration: "vegetables", sortOrder: 1, hidden: false });
  });
  await expect(
    t.action(internal.admin.reviewAccounts.createReviewFarmer, { phone: "07000000001", pin: "1234" }),
  ).rejects.toThrow(/4 digits/);

  const made = await t.action(internal.admin.reviewAccounts.createReviewFarmer, { phone: "0700 000 0001", pin: "4826" });
  expect(made.phone).toBe("+2347000000001");

  const read = () =>
    t.run(async (ctx) => {
      const account = await ctx.db
        .query("authAccounts")
        .withIndex("providerAndAccountId", (q) => q.eq("provider", "phone-code").eq("providerAccountId", "+2347000000001"))
        .unique();
      const farm = await ctx.db.get("farms", made.farmId);
      return { account, farm };
    });
  const { account, farm } = await read();
  expect(await new Scrypt().verify(account!.secret!, "4826")).toBe(true);
  expect(farm!.userId).toBe(account!.userId);
  expect(farm!.holidayMode).toBe(true);
  expect(farm!.status).toBe("active");
  expect(await t.query(internal.phoneAuth.accountFor, { phone: "+2347000000001" })).toMatchObject({ blocked: false, locked: false });

  // Not in the shop's farm list
  const farms = await t.query(api.storefront.farms, {});
  expect(farms.map((f) => f.id)).not.toContain(made.farmId);

  // Run again: new PIN, same farm
  const again = await t.action(internal.admin.reviewAccounts.createReviewFarmer, { phone: "07000000001", pin: "5937" });
  expect(again.farmId).toBe(made.farmId);
  const after = await read();
  expect(await new Scrypt().verify(after.account!.secret!, "5937")).toBe(true);
  expect(await new Scrypt().verify(after.account!.secret!, "4826")).toBe(false);
});
