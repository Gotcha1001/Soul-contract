import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const saveContract = mutation({
  args: {
    answers: v.array(v.string()),
    colorUsed: v.string(),
    colorName: v.string(),
    scroll: v.string(),
    scrollTitle: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    return await ctx.db.insert("soulContracts", {
      userId: identity.subject,
      ...args,
      createdAt: Date.now(),
    });
  },
});

export const getUserContracts = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    return await ctx.db
      .query("soulContracts")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .order("desc")
      .collect();
  },
});

export const deleteContract = mutation({
  args: { id: v.id("soulContracts") },
  handler: async (ctx, { id }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const contract = await ctx.db.get(id);
    if (!contract || contract.userId !== identity.subject) {
      throw new Error("Not authorized");
    }

    await ctx.db.delete(id);
  },
});
