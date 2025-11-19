"use client";

import { CheckCircle, Upload as UploadIcon, X } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { VideoUpload } from "@/components/user-ui/video-upload";

import { Campaign } from "./campaign-card";

interface CampaignVideoUploadProps {
  campaign: Campaign;
  onClose: () => void;
}

export function CampaignVideoUpload({
  campaign,
  onClose,
}: CampaignVideoUploadProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="max-h-[90vh] w-full max-w-2xl overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <UploadIcon className="h-5 w-5" />
            Upload Campaign Video
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Campaign Info */}
          <Card className="border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-900/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 font-bold text-white">
                    {campaign.brandLogo}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h4 className="font-medium text-emerald-900 dark:text-emerald-100">
                    {campaign.title}
                  </h4>
                  <p className="text-sm text-emerald-700 dark:text-emerald-200">
                    {campaign.brandName} • {campaign.currency}{" "}
                    {campaign.price.toLocaleString()}
                  </p>
                </div>
                <Badge className="bg-emerald-600 text-white">
                  {campaign.category}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Deliverables Checklist */}
          <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20">
            <CardContent className="p-4">
              <h4 className="mb-3 font-medium text-blue-900 dark:text-blue-100">
                Campaign Deliverables
              </h4>
              <div className="space-y-2">
                {campaign.deliverables.map((deliverable, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-blue-800 dark:text-blue-200">
                      {deliverable}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Video Upload Component */}
          <VideoUpload
            type="campaign"
            campaignId={campaign._id || campaign.id?.toString()}
            campaignName={campaign.title}
            onUploadComplete={onClose}
          />

          {/* Upload Guidelines */}
          <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20">
            <CardContent className="p-4">
              <h4 className="mb-2 font-medium text-orange-900 dark:text-orange-100">
                Campaign Video Guidelines
              </h4>
              <ul className="space-y-1 text-sm text-orange-800 dark:text-orange-200">
                <li>• Ensure video meets all campaign requirements</li>
                <li>• Brand will review and approve your submission</li>
                <li>• Payment will be processed after approval</li>
                <li>
                  • Follow brand guidelines and deliverable specifications
                </li>
              </ul>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}

