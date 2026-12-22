/// <reference types="node" />
"use node";

import { randomBytes, scrypt } from "node:crypto";
import { v } from "convex/values";
import { internalAction } from "./_generated/server";

// Keep scrypt outside auth:store's mutation CPU budget. Match Lucia Scrypt
// exactly, including NFKC and the ASCII hex salt (not the decoded bytes).
export const derive = internalAction({
  args: { password: v.string(), salt: v.optional(v.string()) },
  returns: v.string(),
  handler: async (_, { password, salt = randomBytes(16).toString("hex") }): Promise<string> => {
    if (!/^[0-9a-f]{32}$/.test(salt)) throw new Error("Invalid credential salt");
    const key = await new Promise<Buffer>((resolve, reject) => {
      scrypt(password.normalize("NFKC"), salt, 64, { N: 16384, r: 16, p: 1, maxmem: 64 * 1024 * 1024 },
        (error, result) => error ? reject(error) : resolve(result));
    });
    return `${salt}:${key.toString("hex")}`;
  },
});
