import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createCreator = mutation({
  args: {
    clerkId: v.string(),
    name: v.string(),
    email: v.string(),
    creatorType: v.union(v.literal("Content Creator"), v.literal("Social Media Influencer")),
    niche: v.string(),
    subNiches: v.array(v.string()),
    pricing: v.object({
      sec15: v.object({
        type: v.union(v.literal("fixed"), v.literal("range")),
        amount: v.optional(v.number()),
        min: v.optional(v.number()),
        max: v.optional(v.number()),
      }),
      sec30: v.object({
        type: v.union(v.literal("fixed"), v.literal("range")),
        amount: v.optional(v.number()),
        min: v.optional(v.number()),
        max: v.optional(v.number()),
      }),
      sec60: v.object({
        type: v.union(v.literal("fixed"), v.literal("range")),
        amount: v.optional(v.number()),
        min: v.optional(v.number()),
        max: v.optional(v.number()),
      }),
      min1to5: v.object({
        type: v.union(v.literal("fixed"), v.literal("range")),
        amount: v.optional(v.number()),
        min: v.optional(v.number()),
        max: v.optional(v.number()),
      }),
      min5plus: v.object({
        type: v.union(v.literal("fixed"), v.literal("range")),
        amount: v.optional(v.number()),
        min: v.optional(v.number()),
        max: v.optional(v.number()),
      }),
    }),
    bio: v.string(),
    socialPlatforms: v.object({
      instagram: v.boolean(),
      facebook: v.boolean(),
      tiktok: v.boolean(),
      youtube: v.boolean(),
    }),
    panCard: v.string(),
    phoneNumber: v.string(),
    legalName: v.string(),
    location: v.object({
      country: v.string(),
      province: v.string(),
      district: v.string(),
      city: v.string(),
      street: v.string(),
      zipCode: v.string(),
    }),
    paymentId: v.optional(v.string()),
    profilePictureFileId: v.optional(v.id("_storage")),
    nationalIdFileId: v.optional(v.id("_storage")),
    panCardDocumentFileId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    if (identity.subject !== args.clerkId) throw new Error("Unauthorized");
    
    // Get the current user's Convex user record
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();

    if (!currentUser) {
      throw new Error("User not found");
    }

    // Check if creator already exists
    const existingCreator = await ctx.db
      .query("creators")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();

    if (existingCreator) {
      throw new Error("Creator profile already exists");
    }

    const now = Date.now();
    
    const creatorId = await ctx.db.insert("creators", {
      clerkId: args.clerkId,
      name: args.name,
      email: args.email,
      creatorType: args.creatorType,
      niche: args.niche,
      subNiches: args.subNiches,
      pricing: args.pricing,
      bio: args.bio,
      socialPlatforms: args.socialPlatforms,
      panCard: args.panCard,
      phoneNumber: args.phoneNumber,
      legalName: args.legalName,
      location: args.location,
      paymentId: args.paymentId,
      profilePictureFileId: args.profilePictureFileId,
      nationalIdFileId: args.nationalIdFileId,
      panCardDocumentFileId: args.panCardDocumentFileId,
      verifyStatus: "pending",
      isOnboardingComplete: true,
      createdAt: now,
      updatedAt: now,
    });

    return creatorId;
  },
});

export const getCreatorByClerkId = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    // Check authentication
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null; // Return null instead of throwing error for unauthenticated users
    }
    
    // Only allow users to query their own creator profile
    if (identity.subject !== args.clerkId) {
      return null; // Return null for unauthorized access
    }
    
    const creator = await ctx.db
      .query("creators")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();
    
    return creator;
  },
});

export const getCreatorById = query({
  args: { creatorId: v.id("creators") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    
    const creator = await ctx.db.get(args.creatorId);
    if (!creator) {
      return null;
    }
    
    return creator;
  },
});

export const getPendingCreators = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    
    // First check if user exists in users table with moderator role
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    
    if (!user) {
      throw new Error("User not found");
    }
    
    // Check if user has moderator role OR exists in moderators table
    const isModerator = user.roles.includes("moderator");
    
    const moderatorRecord = await ctx.db
      .query("moderators")
      .withIndex("by_email", (q) => q.eq("email", user.email))
      .first();
    
    const hasModeratorAccess = isModerator || (moderatorRecord && moderatorRecord.isActive);
    
    if (!hasModeratorAccess) {
      throw new Error("Unauthorized - moderator access required");
    }
    
    return await ctx.db
      .query("creators")
      .filter((q) => q.eq(q.field("verifyStatus"), "pending"))
      .collect();
  },
});

export const getCreatorVideos = query({
  args: { creatorId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    
    // Check if user is a moderator
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    
    if (!user) throw new Error("User not found");
    
    const moderatorRecord = await ctx.db
      .query("moderators")
      .withIndex("by_email", (q) => q.eq("email", user.email))
      .first();
    
    const hasModeratorAccess = user.roles.includes("moderator") || (moderatorRecord && moderatorRecord.isActive);
    
    if (!hasModeratorAccess) {
      throw new Error("Unauthorized - moderator access required");
    }
    
    return await ctx.db
      .query("videoFeeds")
      .withIndex("by_creator", (q) => q.eq("creatorId", args.creatorId))
      .collect();
  },
});

export const getCreatorProfilePicture = query({
  args: { creatorId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    
    // Check if user is a moderator
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    
    if (!user) throw new Error("User not found");
    
    const moderatorRecord = await ctx.db
      .query("moderators")
      .withIndex("by_email", (q) => q.eq("email", user.email))
      .first();
    
    const hasModeratorAccess = user.roles.includes("moderator") || (moderatorRecord && moderatorRecord.isActive);
    
    if (!hasModeratorAccess) {
      throw new Error("Unauthorized - moderator access required");
    }
    
    // Get creator data
    const creator = await ctx.db
      .query("creators")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.creatorId))
      .first();
    
    if (!creator || !creator.profilePictureFileId) {
      return null;
    }
    
    // Get the file URL from storage
    return await ctx.storage.getUrl(creator.profilePictureFileId);
  },
});

export const updateCreator = mutation({
  args: {
    creatorId: v.id("creators"),
    name: v.optional(v.string()),
    bio: v.optional(v.string()),
    profilePicture: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    
    const creator = await ctx.db.get(args.creatorId);
    if (!creator) {
      throw new Error("Creator not found");
    }
    
    if (creator.clerkId !== identity.subject) {
      throw new Error("Unauthorized");
    }
    
    const updates: any = {
      updatedAt: Date.now(),
    };
    
    if (args.name !== undefined) updates.name = args.name;
    if (args.bio !== undefined) updates.bio = args.bio;
    if (args.profilePicture !== undefined) updates.profilePicture = args.profilePicture;
    
    await ctx.db.patch(args.creatorId, updates);
    
    return args.creatorId;
  },
});

export const approveCreator = mutation({
  args: { creatorId: v.id("creators") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    
    // Check if user is a moderator
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    
    if (!user) throw new Error("User not found");
    
    const moderatorRecord = await ctx.db
      .query("moderators")
      .withIndex("by_email", (q) => q.eq("email", user.email))
      .first();
    
    const hasModeratorAccess = user.roles.includes("moderator") || (moderatorRecord && moderatorRecord.isActive);
    
    if (!hasModeratorAccess) {
      throw new Error("Unauthorized - moderator access required");
    }
    
    await ctx.db.patch(args.creatorId, {
      verifyStatus: "verified",
      updatedAt: Date.now(),
    });
    
    return args.creatorId;
  },
});

export const rejectCreator = mutation({
  args: { creatorId: v.id("creators") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    
    // Check if user is a moderator
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    
    if (!user) throw new Error("User not found");
    
    const moderatorRecord = await ctx.db
      .query("moderators")
      .withIndex("by_email", (q) => q.eq("email", user.email))
      .first();
    
    const hasModeratorAccess = user.roles.includes("moderator") || (moderatorRecord && moderatorRecord.isActive);
    
    if (!hasModeratorAccess) {
      throw new Error("Unauthorized - moderator access required");
    }
    
    await ctx.db.patch(args.creatorId, {
      verifyStatus: "rejected",
      updatedAt: Date.now(),
    });
    
    return args.creatorId;
  },
});

export const searchCreators = query({
  args: {
    searchQuery: v.optional(v.string()),
    niche: v.optional(v.string()),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    // Check if user is a moderator
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) throw new Error("User not found");

    const moderatorRecord = await ctx.db
      .query("moderators")
      .withIndex("by_email", (q) => q.eq("email", user.email))
      .first();

    const hasModeratorAccess = user.roles.includes("moderator") || (moderatorRecord && moderatorRecord.isActive);

    if (!hasModeratorAccess) {
      throw new Error("Unauthorized - moderator access required");
    }

    let query = ctx.db.query("creators");

    // Apply filters
    if (args.searchQuery) {
      query = query.filter((q) => 
        q.or(
          q.eq(q.field("name"), args.searchQuery),
          q.eq(q.field("email"), args.searchQuery)
        )
      );
    }

    if (args.niche) {
      query = query.filter((q) => q.eq(q.field("niche"), args.niche));
    }

    if (args.status) {
      query = query.filter((q) => q.eq(q.field("verifyStatus"), args.status));
    }

    return query.order("desc").take(9);
  },
});