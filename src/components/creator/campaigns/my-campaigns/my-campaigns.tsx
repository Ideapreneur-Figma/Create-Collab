"use client";

import { useState } from "react";

import { useQuery } from "convex/react";
import { CheckCircle, Clock, XCircle } from "lucide-react";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/user-ui/page-header";

import { api } from "../../../../../convex/_generated/api";
import { Campaign, CampaignCard } from "../shared";

interface MyCampaign extends Campaign {
  joinedDate: string;
  deadline: string;
  progress: number;
  completedDeliverables: string[];
}

interface MyCampaignsProps {
  onViewCampaign?: (campaign: MyCampaign) => void;
}

export function MyCampaigns({ onViewCampaign }: MyCampaignsProps) {
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  const joinedCampaigns = useQuery(api.campaigns.getCreatorJoinedCampaigns);

  const statusOptions = ["all", "active", "completed", "pending", "rejected"];

  const filteredCampaigns = (joinedCampaigns || []).filter(
    (campaign) => selectedStatus === "all" || campaign.status === selectedStatus
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <Clock className="h-4 w-4" />;
      case "completed":
        return <CheckCircle className="h-4 w-4" />;
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "rejected":
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="pb-20 md:pb-8">
      <PageHeader title="My Campaigns">
        {/* Status Filter */}
        <div className="px-4 pb-4">
          <Tabs value={selectedStatus} onValueChange={setSelectedStatus}>
            <TabsList
              className="bg-muted grid w-full"
              style={{
                gridTemplateColumns: `repeat(${statusOptions.length}, 1fr)`,
              }}
            >
              {statusOptions.map((status) => (
                <TabsTrigger
                  key={status}
                  value={status}
                  className="flex items-center gap-1 text-xs data-[state=active]:bg-emerald-500 data-[state=active]:text-white"
                >
                  {getStatusIcon(status)}
                  {status === "all"
                    ? "All"
                    : status.charAt(0).toUpperCase() + status.slice(1)}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </PageHeader>

      {/* Campaigns List */}
      <div className="space-y-4 p-4">
        {joinedCampaigns === undefined ? (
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
              {selectedStatus === "all"
                ? "You haven't joined any campaigns yet"
                : `No ${selectedStatus} campaigns found`}
            </p>
          </div>
        ) : (
          filteredCampaigns.map((campaign) => (
            <CampaignCard
              key={campaign._id}
              campaign={{
                id: campaign._id,
                title: campaign.title,
                description: campaign.description,
                brandName: campaign.brandName,
                brandLogo: campaign.brandLogo,
                price: campaign.price,
                currency: campaign.currency,
                createdDate: campaign.createdDate,
                validTillDate: campaign.validTillDate,
                creatorsSlotRemaining: campaign.creatorsSlotRemaining,
                totalSlots: campaign.totalSlots,
                category: campaign.category,
                requirements: campaign.requirements,
                deliverables: campaign.deliverables,
                status: campaign.status,
              }}
              onViewCampaign={onViewCampaign}
              showProgress={false}
              isApplied={true}
            />
          ))
        )}
      </div>
    </div>
  );
}
