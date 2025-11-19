import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createModerator = mutation({
  args: {
    email: v.string(),
    name: v.string(),
    role: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("moderators", {
      email: args.email,
      name: args.name,
      role: args.role,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const getModeratorByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("moderators")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();
  },
});

export const checkModeratorAccess = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const moderator = await ctx.db
      .query("moderators")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();
    
    return moderator && moderator.isActive;
  },
});

export const getModeratorRole = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const moderator = await ctx.db
      .query("moderators")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();
    
    return moderator?.role || null;
  },
});

export const getAllModerators = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    
    if (!user) throw new Error("User not found");
    
    const moderatorRecord = await ctx.db
      .query("moderators")
      .withIndex("by_email", (q) => q.eq("email", user.email))
      .first();
    
    if (!moderatorRecord || moderatorRecord.role !== "admin") {
      throw new Error("Admin access required");
    }
    
    return await ctx.db.query("moderators").collect();
  },
});

export const addDemoModerator = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if moderator already exists
    const existing = await ctx.db
      .query("moderators")
      .withIndex("by_email", (q) => q.eq("email", "rominyadavflat+moderator@gmail.com"))
      .first();
    
    if (existing) {
      return { success: false, message: "Moderator already exists" };
    }
    
    const now = Date.now();
    const moderatorId = await ctx.db.insert("moderators", {
      email: "rominyadavflat+moderator@gmail.com",
      name: "Demo Moderator",
      role: "admin",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
    
    return { success: true, moderatorId };
  },
});