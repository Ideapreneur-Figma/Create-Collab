import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    avatar: v.optional(v.string()),
    roles: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    // Only allow user to create/update their own record
    if (identity.subject !== args.clerkId) throw new Error("Unauthorized");
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();
    if (existingUser) {
      return existingUser._id;
    }
    const now = Date.now();
    return await ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: args.email,
      name: args.name,
      avatar: args.avatar,
      roles: args.roles || ["creator"],
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const getUserByClerkId = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    // Only allow user to fetch their own record
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    if (!user) return null;
    if (user.clerkId !== args.clerkId) throw new Error("Unauthorized");
    return user;
  },
});

export const getUserByClerkIdForModerator = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    
    // Check if user is a moderator
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    
    if (!currentUser) throw new Error("User not found");
    
    const moderator = await ctx.db
      .query("moderators")
      .withIndex("by_email", (q) => q.eq("email", currentUser.email))
      .first();
    
    if (!moderator) throw new Error("Unauthorized: Moderator access required");
    
    // Return the requested user data
    return await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();
  },
});

export const getAllUsers = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    // Optionally restrict to admin users only
    // For now, allow any authenticated user
    return await ctx.db.query("users").collect();
  },
});

export const getUserById = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    // Only allow user to fetch their own record
    const user = await ctx.db.get(args.userId);
    if (!user) return null;
    // Only allow if the current user is requesting their own record
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    if (!currentUser) throw new Error("User not found");
    if (currentUser._id !== args.userId) throw new Error("Unauthorized");
    return user;
  },
});

export const deleteUser = mutation({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    // Only allow user to delete their own record
    if (identity.subject !== args.clerkId) throw new Error("Unauthorized");
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();
    if (!user) return null;
    await ctx.db.insert("deletedUsers", {
      clerkId: user.clerkId,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      roles: user.roles,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      deletedAt: Date.now(),
    });
    await ctx.db.delete(user._id);
    return user._id;
  },
});

export const updateAvatar = mutation({
  args: { userId: v.id("users"), avatarFileId: v.id("_storage") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const user = await ctx.db.get(args.userId);
    if (!user) throw new Error("User not found");
    // Only allow if the current user is updating their own avatar
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    if (!currentUser) throw new Error("User not found");
    if (currentUser._id !== args.userId) throw new Error("Unauthorized");
    const avatarUrl = await ctx.storage.getUrl(args.avatarFileId);
    if (!avatarUrl) throw new Error("Failed to get avatar URL");
    return await ctx.db.patch(args.userId, {
      avatar: avatarUrl,
      updatedAt: Date.now(),
    });
  },
});

