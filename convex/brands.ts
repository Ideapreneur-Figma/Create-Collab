import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createBrand = mutation({
  args: {
    clerkId: v.string(),
    companyName: v.string(),
    industry: v.string(),
    email: v.string(),
    phone: v.string(),
    website: v.optional(v.string()),
    description: v.optional(v.string()),
    founded: v.optional(v.string()),
    employees: v.optional(v.string()),
    revenue: v.optional(v.string()),
    socialMedia: v.object({
      facebook: v.object({ connected: v.boolean(), accountName: v.optional(v.string()) }),
      instagram: v.object({ connected: v.boolean(), accountName: v.optional(v.string()) }),
      twitter: v.object({ connected: v.boolean(), accountName: v.optional(v.string()) }),
      linkedin: v.object({ connected: v.boolean(), accountName: v.optional(v.string()) }),
    }),
    location: v.object({
      address: v.string(),
      city: v.string(),
      country: v.string(),
      province: v.string(),
    }),
    documents: v.object({
      panNumber: v.optional(v.string()),
      vatNumber: v.optional(v.string()),
      companyRegistration: v.optional(v.string()),
      registrationNumber: v.optional(v.string()),
    }),
    adminUsers: v.array(v.object({
      userId: v.string(),
      name: v.optional(v.string()),
      email: v.optional(v.string()),
      role: v.string(),
      phone: v.string(),
      isPrimary: v.boolean(),
    })),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    if (identity.subject !== args.clerkId) throw new Error("Unauthorized");

    // Get the current user's Convex user record
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    if (!currentUser) throw new Error("Current user not found");

    // Process admin users - for now, only save the current user as admin
    // Additional users would need to be invited/added through a separate process
    const processedAdminUsers = [];

    // Find the current user in the admin users array
    const currentUserAdmin = args.adminUsers.find(admin => admin.userId === identity.subject);
    if (currentUserAdmin) {
      processedAdminUsers.push({
        userId: currentUser._id,
        name: currentUserAdmin.name || currentUser.name || "Admin User",
        email: currentUserAdmin.email || currentUser.email || args.email,
        role: currentUserAdmin.role,
        phone: currentUserAdmin.phone,
        isPrimary: true, // Current user is always primary
      });
    } else {
      // Fallback: create admin user from current user data
      processedAdminUsers.push({
        userId: currentUser._id,
        name: currentUser.name || "Admin User",
        email: currentUser.email || args.email,
        role: "Owner",
        phone: args.phone,
        isPrimary: true,
      });
    }

    const now = Date.now();
    return await ctx.db.insert("brands", {
      ...args,
      adminUsers: processedAdminUsers,
      verifyStatus: "pending",
      isOnboardingComplete: true,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const getBrandByClerkId = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null; // Return null instead of throwing error for unauthenticated users
    }

    // Only allow users to query their own brand profile
    if (identity.subject !== args.clerkId) {
      return null; // Return null for unauthorized access
    }

    return await ctx.db
      .query("brands")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();
  },
});

export const getBrandById = query({
  args: { brandId: v.id("brands") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    if (!user) throw new Error("User not found");
    const brand = await ctx.db.get(args.brandId);
    if (!brand) return null;
    // Only allow admin users of the brand to fetch
    if (!brand.adminUsers.some((admin: any) => admin.userId && admin.userId === user._id)) {
      throw new Error("Unauthorized");
    }
    return brand;
  },
});

export const checkBrandAccess = query({
  args: { brandId: v.id("brands"), userId: v.id("users") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    // Only allow the user to check their own access
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    if (!user) throw new Error("User not found");
    if (user._id !== args.userId) throw new Error("Unauthorized");
    const brand = await ctx.db.get(args.brandId);
    if (!brand) return false;
    return brand.adminUsers.some(admin => admin.userId === args.userId);
  },
});

export const getBrandByUserId = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    if (!user) throw new Error("User not found");
    if (user._id !== args.userId) throw new Error("Unauthorized");
    const brands = await ctx.db.query("brands").collect();
    return brands.find(brand =>
      brand.adminUsers.some((admin: any) => admin.userId === args.userId)
    ) || null;
  },
});

export const updateLogo = mutation({
  args: { brandId: v.id("brands"), logoFileId: v.id("_storage") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    if (!user) throw new Error("User not found");
    const brand = await ctx.db.get(args.brandId);
    if (!brand) throw new Error("Brand not found");
    // Only allow admin users to update logo
    if (!brand.adminUsers.some((admin: any) => admin.userId && admin.userId === user._id)) {
      throw new Error("Unauthorized");
    }
    const logoUrl = await ctx.storage.getUrl(args.logoFileId);
    if (!logoUrl) throw new Error("Failed to get logo URL");
    return await ctx.db.patch(args.brandId, {
      logo: logoUrl,
      updatedAt: Date.now(),
    });
  },
});

// Moderator-specific queries
export const getPendingBrands = query({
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
      .query("brands")
      .filter((q) => q.eq(q.field("verifyStatus"), "pending"))
      .collect();
  },
});

export const getBrandLogo = query({
  args: { brandId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    // Check if user is a moderator
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!user) return null;

    const moderatorRecord = await ctx.db
      .query("moderators")
      .withIndex("by_email", (q) => q.eq("email", user.email))
      .first();

    const hasModeratorAccess = user.roles.includes("moderator") || (moderatorRecord && moderatorRecord.isActive);

    if (!hasModeratorAccess) {
      return null;
    }

    // Get brand data
    const brand = await ctx.db
      .query("brands")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.brandId))
      .first();

    if (!brand || !brand.logo) {
      return null;
    }

    return brand.logo;
  },
});

export const approveBrand = mutation({
  args: { brandId: v.id("brands") },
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

    return await ctx.db.patch(args.brandId, {
      verifyStatus: "verified",
      updatedAt: Date.now(),
    });
  },
});

export const rejectBrand = mutation({
  args: { brandId: v.id("brands") },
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

    return await ctx.db.patch(args.brandId, {
      verifyStatus: "rejected",
      updatedAt: Date.now(),
    });
  },
});

export const searchBrands = query({
  args: {
    searchQuery: v.optional(v.string()),
    industry: v.optional(v.string()),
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

    let query = ctx.db.query("brands");

    if (args.industry) {
      query = query.filter((q) => q.eq(q.field("industry"), args.industry));
    }

    if (args.status) {
      query = query.filter((q) => q.eq(q.field("verifyStatus"), args.status));
    }

    return query.order("desc").take(9);
  },
});