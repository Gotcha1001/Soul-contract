import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    imageUrl: v.optional(v.string()),
    createdAt: v.number(),
    // Progress tracking
    currentPuzzleId: v.optional(v.string()), // e.g. "p3"
    solvedCount: v.number(), // for quick stats
    lastSolvedAt: v.optional(v.number()),
  }).index("by_clerk_id", ["clerkId"]),

  // History of solved puzzles
  soulContracts: defineTable({
    userId: v.string(),
    answers: v.array(v.string()), // answers to the 5 questions
    colorUsed: v.string(),
    colorName: v.string(),
    scroll: v.string(), // the AI-generated soul mission text
    scrollTitle: v.string(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),
});
