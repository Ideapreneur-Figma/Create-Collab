import { useQuery } from "convex/react";
import {
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  FileText,
  Gift,
  Globe,
  Target,
  Users,
  XCircle
} from "lucide-react";
import { api } from "../../../convex/_generated/api";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface CampaignLayoutProps {
  campaign: {
    _id: string;
    title: string;
    brandName: string;
    brandLogo: string;
    status: "pending" | "approved" | "rejected" | "active" | "completed";
    price: number;
    rewardTypes: ("cash" | "product" | "coupon")[];
    totalSlots: number;
    creatorsSlotRemaining: number;
    category: string;
    createdAt: number;
    validTillDate: string;
    campaignAcceptanceUntil: string;
    videoDeliveryUntil: string;
    description: string;
    timezone: string;
    requirements: string[];
    deliverables: string[];
  };
  onApprove?: (campaignId: string) => void;
  onReject?: (campaignId: string) => void;
  onClose?: () => void;
}

interface Creator {
  id: string;
  name: string;
  avatar: string;
  followers: string;
  niche: string;
  location: string;
  joinedDate: string;


}

const getStatusColor = (status: string) => {
  switch (status) {
    case "pending":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300";
    case "approved":
      return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300";
    case "rejected":
      return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300";
    case "active":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300";
    case "completed":
      return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
  }
};

const getRewardTypeIcon = (type: string) => {
  switch (type) {
    case "cash":
      return <DollarSign className="h-5 w-5" />;
    case "product":
      return <Gift className="h-5 w-5" />;
    case "coupon":
      return <Gift className="h-5 w-5" />;
    case "mixed":
      return (
        <div className="flex gap-1">
          <DollarSign className="h-4 w-4" />
          <Gift className="h-4 w-4" />
        </div>
      );
    default:
      return <Gift className="h-5 w-5" />;
  }
};



export function CampaignLayout({
  campaign,
  onApprove,
  onReject,
  onClose,
}: CampaignLayoutProps) {
  return (
    <div className="animate-in fade-in fixed inset-0 z-50 flex items-start justify-center bg-gradient-to-b from-black/10 via-black/20 to-black/30 p-4 pt-8 backdrop-blur-sm duration-300">
      <div className="animate-in slide-in-from-top-4 relative max-h-[90vh] w-full max-w-6xl scale-100 transform overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl transition-all duration-300 hover:scale-[1.02] dark:border-slate-600 dark:bg-slate-800">
        {/* 3D Depth Effect */}
        <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-white via-gray-50 to-gray-100 opacity-50 dark:from-slate-800 dark:via-slate-700 dark:to-slate-600"></div>
        <div className="relative z-10">
          <div className="p-6">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-blue-400 to-purple-500 text-lg font-semibold text-white">
                  {campaign.brandLogo}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {campaign.title}
                  </h2>
                  <p className="text-gray-600 dark:text-slate-300">
                    by {campaign.brandName}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge className={getStatusColor(campaign.status)}>
                  {campaign.status.charAt(0).toUpperCase() +
                    campaign.status.slice(1)}
                </Badge>
                <Button variant="outline" onClick={onClose}>
                  Close
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Main Content - Left Column */}
              <div className="space-y-6 lg:col-span-2">
                {/* Campaign Title Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <Target className="h-5 w-5" />
                      Campaign Overview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                        {campaign.title}
                      </h3>
                      <p className="leading-relaxed text-gray-700 dark:text-slate-300">
                        {campaign.description}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {campaign.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {campaign.totalSlots} slots
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Campaign Details Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <Calendar className="h-5 w-5" />
                      Campaign Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                            Timezone
                          </label>
                          <p className="mt-1 flex items-center gap-2 text-sm text-gray-900 dark:text-white">
                            <Globe className="h-4 w-4" />
                            {campaign.timezone}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                            Campaign Valid Until
                          </label>
                          <p className="mt-1 flex items-center gap-2 text-sm text-gray-900 dark:text-white">
                            <Clock className="h-4 w-4" />
                            {campaign.validTillDate}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                            Campaign Acceptance Until
                          </label>
                          <p className="mt-1 flex items-center gap-2 text-sm text-gray-900 dark:text-white">
                            <Calendar className="h-4 w-4" />
                            {campaign.campaignAcceptanceUntil}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                            Video Delivery Until
                          </label>
                          <p className="mt-1 flex items-center gap-2 text-sm text-gray-900 dark:text-white">
                            <Clock className="h-4 w-4" />
                            {campaign.videoDeliveryUntil}
                          </p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                            Price per Creator
                          </label>
                          <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                            NPR {campaign.price.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                            Total Slots
                          </label>
                          <p className="text-sm text-gray-900 dark:text-white">
                            {campaign.totalSlots} creators
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                            Slots Remaining
                          </label>
                          <p className="text-sm text-gray-900 dark:text-white">
                            {campaign.creatorsSlotRemaining} creators
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Creator Requirements Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <Users className="h-5 w-5" />
                      Requirements & Deliverables
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                          Requirements
                        </label>
                        <ul className="mt-2 space-y-1">
                          {campaign.requirements.map((req, index) => (
                            <li
                              key={index}
                              className="flex items-center gap-2 text-sm text-gray-900 dark:text-white"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
                              {req}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                          Deliverables
                        </label>
                        <ul className="mt-2 space-y-1">
                          {campaign.deliverables.map((del, index) => (
                            <li
                              key={index}
                              className="flex items-center gap-2 text-sm text-gray-900 dark:text-white"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-green-500"></span>
                              {del}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Reward Types Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <Gift className="h-5 w-5" />
                      Reward Types & Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                          Reward Type
                        </label>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {campaign.rewardTypes.map((type) => (
                            <div key={type} className="flex items-center gap-2">
                              {getRewardTypeIcon(type)}
                              <Badge variant="outline" className="px-3 py-1">
                                {type.charAt(0).toUpperCase() + type.slice(1)}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>


                    </div>
                  </CardContent>
                </Card>

                {/* Auto Generated Agreement Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <FileText className="h-5 w-5" />
                      Auto Generated Agreement
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-700 dark:bg-blue-900/20">
                      <div className="space-y-3 text-sm text-blue-800 dark:text-blue-200">
                        <p>
                          <strong>1. Campaign Terms:</strong> Creators must
                          submit videos by {campaign.videoDeliveryUntil}.
                        </p>
                        <p>
                          <strong>2. Content Guidelines:</strong> Videos must
                          follow the provided script and brand guidelines.
                        </p>
                        <p>
                          <strong>3. Reward Distribution:</strong> Rewards will
                          be distributed within 7 days of video approval.
                        </p>
                        <p>
                          <strong>4. Quality Standards:</strong> Videos must
                          meet minimum quality and engagement standards.
                        </p>
                        <p>
                          <strong>5. Rights & Usage:</strong> Brand reserves
                          rights to use approved content for marketing purposes.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Sidebar */}
              <div className="space-y-6">
                {/* Campaign Stats */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-gray-900 dark:text-white">
                      Campaign Stats
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Status
                      </span>
                      <Badge className={getStatusColor(campaign.status)}>
                        {campaign.status.charAt(0).toUpperCase() +
                          campaign.status.slice(1)}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Created
                      </span>
                      <span className="text-sm text-gray-900 dark:text-white">
                        {new Date(campaign.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Valid Until
                      </span>
                      <span className="text-sm text-gray-900 dark:text-white">
                        {campaign.validTillDate}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Brand
                      </span>
                      <span className="text-sm text-gray-900 dark:text-white">
                        {campaign.brandName}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Joined
                      </span>
                      <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                        {campaign.totalSlots - campaign.creatorsSlotRemaining}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Progress
                      </span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {Math.round(
                          ((campaign.totalSlots -
                            campaign.creatorsSlotRemaining) /
                            campaign.totalSlots) *
                          100
                        )}
                        %
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Campaign Joined by Creators */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-gray-900 dark:text-white">
                      Joined Creators
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {(() => {
                        const joinedCreators = useQuery(api.campaigns.getJoinedCreatorsForCampaign, { campaignId: campaign._id as any });

                        if (joinedCreators === undefined) {
                          return (
                            <div className="text-center py-4">
                              <p className="text-gray-500 dark:text-gray-400">Loading creators...</p>
                            </div>
                          );
                        }

                        if (joinedCreators.length === 0) {
                          return (
                            <div className="text-center py-4">
                              <p className="text-gray-500 dark:text-gray-400">No creators have joined this campaign yet</p>
                            </div>
                          );
                        }

                        return joinedCreators.map((creator) => (
                          <div
                            key={creator.id}
                            className="flex items-center gap-3 rounded-lg bg-gray-50 p-3 dark:bg-slate-700"
                          >
                            <Avatar className="h-8 w-8">
                              {creator.avatar ? (
                                <AvatarFallback className="bg-gradient-to-r from-blue-400 to-purple-500 text-xs text-white">
                                  {creator.name.split(' ').map(word => word[0]).join('')}
                                </AvatarFallback>
                              ) : (
                                <AvatarFallback className="bg-gradient-to-r from-blue-400 to-purple-500 text-xs text-white">
                                  {creator.name.split(' ').map(word => word[0]).join('')}
                                </AvatarFallback>
                              )}
                            </Avatar>
                            <div className="min-w-0 flex-1">
                              <h4 className="truncate text-sm font-medium text-gray-900 dark:text-white">
                                {creator.name}
                              </h4>
                              <p className="text-xs text-gray-500 dark:text-slate-400">
                                {creator.followers} followers
                              </p>
                              <p className="text-xs text-gray-500 dark:text-slate-400">
                                {creator.location}
                              </p>
                            </div>

                          </div>
                        ));
                      })()}
                    </div>
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                {campaign.status === "pending" && (
                  <Card>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <Button
                          onClick={() => onApprove?.(campaign._id)}
                          variant="emerald"
                          className="w-full bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Approve Campaign
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => onReject?.(campaign._id)}
                          className="w-full border-red-200 text-red-600 hover:border-red-300"
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Reject Campaign
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
