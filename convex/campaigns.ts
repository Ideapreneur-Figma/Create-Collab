// Get all campaigns (for moderator filtering)
export const getAllCampaigns = query({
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

    const hasModeratorAccess = user.roles.includes("moderator") || (moderatorRecord && moderatorRecord.isActive);

    if (!hasModeratorAccess) {
      throw new Error("Unauthorized - moderator access required");
    }

    return await ctx.db
      .query("campaigns")
      .order("desc")
      .collect();
  },
});
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Create a new campaign
export const createCampaign = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    brandId: v.id("brands"),
    brandName: v.string(),
    brandLogo: v.string(),
    price: v.number(),
    currency: v.string(),
    validTillDate: v.string(),
    campaignAcceptanceUntil: v.string(),
    videoDeliveryUntil: v.string(),
    rewardTypes: v.array(v.union(v.literal("cash"), v.literal("product"), v.literal("coupon"))),
    totalSlots: v.number(),
    category: v.string(),
    requirements: v.array(v.string()),
    deliverables: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    // Check if brand is verified
    const brand = await ctx.db.get(args.brandId);
    if (!brand) {
      throw new Error("Brand not found");
    }

    if (brand.verifyStatus !== "verified") {
      throw new Error("Only verified brands can create campaigns. Please wait for your account to be verified.");
    }

    const now = Date.now();
    const today = new Date().toISOString().split("T")[0];
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const campaignId = await ctx.db.insert("campaigns", {
      title: args.title,
      description: args.description,
      brandId: args.brandId,
      brandName: args.brandName,
      brandLogo: args.brandLogo,
      price: args.price,
      currency: args.currency,
      createdDate: today,
      validTillDate: args.validTillDate,
      campaignAcceptanceUntil: args.campaignAcceptanceUntil,
      videoDeliveryUntil: args.videoDeliveryUntil,
      timezone,
      rewardTypes: args.rewardTypes,
      creatorsSlotRemaining: args.totalSlots,
      totalSlots: args.totalSlots,
      category: args.category,
      requirements: args.requirements,
      deliverables: args.deliverables,
      status: "pending",
      joinedCreators: [],
      createdAt: now,
      updatedAt: now,
    });

    return campaignId;
  },
});

// Get all campaigns for a brand
export const getCampaignsByBrand = query({
  args: { brandId: v.id("brands") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("campaigns")
      .withIndex("by_brand", (q) => q.eq("brandId", args.brandId))
      .order("desc")
      .collect();
  },
});

// Get pending campaigns for moderator review
export const getPendingCampaigns = query({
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

    const hasModeratorAccess = user.roles.includes("moderator") || (moderatorRecord && moderatorRecord.isActive);

    if (!hasModeratorAccess) {
      throw new Error("Unauthorized - moderator access required");
    }

    return await ctx.db
      .query("campaigns")
      .withIndex("by_status", (q) => q.eq("status", "pending"))
      .order("desc")
      .collect();
  },
});

// Approve campaign (moderator only)
export const approveCampaign = mutation({
  args: { campaignId: v.id("campaigns") },
  handler: async (ctx, args) => {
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

    const hasModeratorAccess = user.roles.includes("moderator") || (moderatorRecord && moderatorRecord.isActive);

    if (!hasModeratorAccess) {
      throw new Error("Unauthorized - moderator access required");
    }

    return await ctx.db.patch(args.campaignId, {
      status: "active",
      updatedAt: Date.now(),
    });
  },
});

// Reject campaign (moderator only)
export const rejectCampaign = mutation({
  args: { campaignId: v.id("campaigns") },
  handler: async (ctx, args) => {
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

    const hasModeratorAccess = user.roles.includes("moderator") || (moderatorRecord && moderatorRecord.isActive);

    if (!hasModeratorAccess) {
      throw new Error("Unauthorized - moderator access required");
    }

    return await ctx.db.patch(args.campaignId, {
      status: "rejected",
      updatedAt: Date.now(),
    });
  },
});

// Join campaign (creator only)
export const joinCampaign = mutation({
  args: { campaignId: v.id("campaigns") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const creator = await ctx.db
      .query("creators")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!creator) throw new Error("Creator profile not found");

    const campaign = await ctx.db.get(args.campaignId);
    if (!campaign) throw new Error("Campaign not found");

    if (campaign.status !== "active") {
      throw new Error("Campaign is not active");
    }

    if (campaign.creatorsSlotRemaining <= 0) {
      throw new Error("No slots remaining");
    }

    if (campaign.joinedCreators.includes(creator._id)) {
      throw new Error("Already joined this campaign");
    }

    // Check if campaign is expired
    const today = new Date().toISOString().split("T")[0];
    if (campaign.validTillDate < today) {
      await ctx.db.patch(args.campaignId, { status: "expired" });
      throw new Error("Campaign has expired");
    }

    const newSlotsRemaining = campaign.creatorsSlotRemaining - 1;
    const newStatus = newSlotsRemaining <= 0 ? "full" : campaign.status;

    await ctx.db.patch(args.campaignId, {
      joinedCreators: [...campaign.joinedCreators, creator._id],
      creatorsSlotRemaining: newSlotsRemaining,
      status: newStatus,
      updatedAt: Date.now(),
    });

    return args.campaignId;
  },
});

// Check if creator has joined campaign
export const hasJoinedCampaign = query({
  args: { campaignId: v.id("campaigns") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return false;

    const creator = await ctx.db
      .query("creators")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!creator) return false;

    const campaign = await ctx.db.get(args.campaignId);
    if (!campaign) return false;

    return campaign.joinedCreators.includes(creator._id);
  },
});

// Get all campaigns for creators to explore (active, completed, full)
export const getExploreCampaigns = query({
  args: {},
  handler: async (ctx) => {
    const today = new Date().toISOString().split("T")[0];

    const campaigns = await ctx.db
      .query("campaigns")
      .filter((q) =>
        q.or(
          q.eq(q.field("status"), "active"),
          q.eq(q.field("status"), "completed"),
          q.eq(q.field("status"), "full")
        )
      )
      .order("desc")
      .collect();

    // Filter out expired campaigns (check on client side)
    return campaigns.filter(campaign =>
      campaign.status !== "active" || campaign.validTillDate >= today
    );
  },
});

// Update expired campaigns (separate mutation)
export const updateExpiredCampaigns = mutation({
  args: {},
  handler: async (ctx) => {
    const today = new Date().toISOString().split("T")[0];

    const activeCampaigns = await ctx.db
      .query("campaigns")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();

    for (const campaign of activeCampaigns) {
      if (campaign.validTillDate < today) {
        await ctx.db.patch(campaign._id, {
          status: "expired",
          updatedAt: Date.now(),
        });
      }
    }
  },
});

// Keep the original for backward compatibility
export const getActiveCampaigns = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("campaigns")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .order("desc")
      .collect();
  },
});

// Get campaigns by category
export const getCampaignsByCategory = query({
  args: { category: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("campaigns")
      .withIndex("by_category", (q) => q.eq("category", args.category))
      .filter((q) => q.eq(q.field("status"), "active"))
      .order("desc")
      .collect();
  },
});

// Get a single campaign by ID
export const getCampaignById = query({
  args: { campaignId: v.id("campaigns") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.campaignId);
  },
});

// Update campaign
export const updateCampaign = mutation({
  args: {
    campaignId: v.id("campaigns"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    validTillDate: v.optional(v.string()),
    totalSlots: v.optional(v.number()),
    category: v.optional(v.string()),
    requirements: v.optional(v.array(v.string())),
    deliverables: v.optional(v.array(v.string())),
    status: v.optional(v.union(v.literal("active"), v.literal("pending"), v.literal("completed"), v.literal("paused"), v.literal("full"))),
  },
  handler: async (ctx, args) => {
    const { campaignId, ...updates } = args;

    await ctx.db.patch(campaignId, {
      ...updates,
      updatedAt: Date.now(),
    });

    return campaignId;
  },
});

// Delete campaign
export const deleteCampaign = mutation({
  args: { campaignId: v.id("campaigns") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.campaignId);
    return args.campaignId;
  },
});

// Get campaigns that a creator has joined
export const getCreatorJoinedCampaigns = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const creator = await ctx.db
      .query("creators")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();

    if (!creator) throw new Error("Creator profile not found");

    // Get all campaigns where this creator is in joinedCreators array
    const allCampaigns = await ctx.db.query("campaigns").collect();
    const joinedCampaigns = allCampaigns.filter(campaign => 
      campaign.joinedCreators.includes(creator._id)
    );

    return joinedCampaigns;
  },
});

// Get joined creators for a campaign
export const getJoinedCreatorsForCampaign = query({
  args: { campaignId: v.id("campaigns") },
  handler: async (ctx, args) => {
    const campaign = await ctx.db.get(args.campaignId);
    if (!campaign) throw new Error("Campaign not found");

    const creatorPromises = campaign.joinedCreators.map(async (creatorId) => {
      const creator = await ctx.db.get(creatorId);
      if (!creator) return null;

      // Get video submission if any
      const video = await ctx.db
        .query("videoFeeds")
        .withIndex("by_campaign", (q) => q.eq("campaignId", args.campaignId))
        .filter((q) => q.eq(q.field("creatorId"), creator.clerkId))
        .first();

      return {
        id: creator._id,
        name: creator.name,
        avatar: creator.profilePictureFileId || '',
        followers: "N/A", // This would need to be added to the creator schema if needed
        niche: creator.niche,
        location: `${creator.location.city}, ${creator.location.country}`,
        joinedDate: new Date(creator.createdAt).toISOString().split('T')[0],
      };
    });

    const creators = await Promise.all(creatorPromises);
    return creators.filter((creator) => creator !== null); // Filter out any null values
  },
});

// Update campaign slot count (when creator applies)
export const updateCampaignSlots = mutation({
  args: {
    campaignId: v.id("campaigns"),
    slotsUsed: v.number(),
  },
  handler: async (ctx, args) => {
    const campaign = await ctx.db.get(args.campaignId);
    if (!campaign) {
      throw new Error("Campaign not found");
    }

    const newSlotsRemaining = campaign.creatorsSlotRemaining - args.slotsUsed;
    const status = newSlotsRemaining <= 0 ? "full" : campaign.status;

    await ctx.db.patch(args.campaignId, {
      creatorsSlotRemaining: Math.max(0, newSlotsRemaining),
      status,
      updatedAt: Date.now(),
    });

    return args.campaignId;
  },
});