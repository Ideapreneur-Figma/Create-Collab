"use client";

import { useState } from "react";

import { useMutation, useQuery } from "convex/react";

import { api } from "../../../../../convex/_generated/api";
import {
  Campaign,
  CampaignCard,
  CategoryFilter,
  VerificationNotice,
} from "../shared";

interface ExploreCampaignsProps {
  isVerified: boolean;
  onViewCampaign?: (campaign: Campaign) => void;
  onApplyCampaign?: (campaignId: string) => void;
  appliedCampaigns?: string[];
}

export function ExploreCampaigns({
  isVerified,
  onViewCampaign,
  onApplyCampaign,
  appliedCampaigns = [],
}: ExploreCampaignsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [joiningCampaigns, setJoiningCampaigns] = useState<Set<string>>(
    new Set()
  );

  // Get campaigns for exploration from Convex
  const allCampaigns = useQuery(api.campaigns.getExploreCampaigns);
  const joinCampaign = useMutation(api.campaigns.joinCampaign);

  const categories = [
    "all",
    "Fashion",
    "Technology",
    "Health & Fitness",
    "Food & Beverage",
    "Beauty & Skincare",
  ];

  const filteredCampaigns =
    allCampaigns?.filter(
      (campaign) =>
        selectedCategory === "all" || campaign.category === selectedCategory
    ) || [];

  const handleApplyCampaign = async (campaignId: string) => {
    if (joiningCampaigns.has(campaignId)) return;

    setJoiningCampaigns((prev) => new Set(prev).add(campaignId));

    try {
      await joinCampaign({ campaignId: campaignId as any });
    } catch (error) {
      console.error("Error joining campaign:", error);
    } finally {
      setJoiningCampaigns((prev) => {
        const newSet = new Set(prev);
        newSet.delete(campaignId);
        return newSet;
      });
    }
  };

  // Check if campaign is joined by checking the joinedCreators array
  const getCampaignWithJoinStatus = (campaign: any) => {
    // This will be handled by the hasJoinedCampaign query in the card component
    return campaign;
  };

  return (
    <div className="pb-20 md:pb-8">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white p-4 dark:border-slate-600 dark:bg-slate-800">
        <h1 className="mb-3 text-xl font-bold text-gray-900 dark:text-white">
          Explore Campaigns
        </h1>

        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />
      </div>

      {/* Campaigns List */}
      <div className="space-y-4 p-4">
        {allCampaigns === undefined ? (
          <div className="py-12 text-center">
            <div className="mb-4 text-4xl">⏳</div>
            <h3 className="mb-2 text-lg font-medium text-gray-900 dark:text-white">
              Loading campaigns...
            </h3>
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <div className="py-12 text-center">
            <div className="mb-4 text-4xl">📋</div>
            <h3 className="mb-2 text-lg font-medium text-gray-900 dark:text-white">
              No campaigns found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {selectedCategory === "all"
                ? "No active campaigns available"
                : `No ${selectedCategory} campaigns found`}
            </p>
          </div>
        ) : (
          filteredCampaigns.map((campaign) => (
            <EnhancedCampaignCard
              key={campaign._id}
              campaign={campaign as any}
              onViewCampaign={onViewCampaign}
              onApply={handleApplyCampaign}
              isVerified={isVerified}
              isJoining={joiningCampaigns.has(campaign._id)}
            />
          ))
        )}
      </div>

      <VerificationNotice isVerified={isVerified} />
    </div>
  );
}

// Enhanced campaign card that checks join status
function EnhancedCampaignCard({
  campaign,
  onViewCampaign,
  onApply,
  isVerified,
  isJoining,
}: {
  campaign: Campaign;
  onViewCampaign?: (campaign: Campaign) => void;
  onApply?: (campaignId: string) => void;
  isVerified: boolean;
  isJoining: boolean;
}) {
  const hasJoined = useQuery(api.campaigns.hasJoinedCampaign, {
    campaignId: campaign._id as any,
  });

  return (
    <CampaignCard
      campaign={campaign}
      onViewCampaign={onViewCampaign}
      onApply={onApply}
      isVerified={isVerified}
      isApplied={hasJoined || isJoining}
      isJoining={isJoining}
    />
  );
}
