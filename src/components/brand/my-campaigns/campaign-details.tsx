"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import {
  Calendar,
  Flag,
  Play,
  Users,
  Video,
  X,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { VideoModal } from "@/components/moderator/video-modal";

import { api } from "../../../../convex/_generated/api";

interface CampaignDetailsProps {
  campaignId: string;
  onClose: () => void;
}

function VideoThumbnail({ video, aspectClass, onPlay, onRequestReview }: { video: any; aspectClass: string; onPlay: () => void; onRequestReview: () => void }) {
  const thumbnailUrl = useQuery(
    api.videoFeeds.getFileUrl,
    video.thumbnailFileId ? { fileId: video.thumbnailFileId } : "skip"
  );

  return (
    <div className="relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-slate-600 dark:bg-slate-700">
      <div className={`group relative ${aspectClass} bg-gradient-to-br from-gray-200 to-gray-300 dark:from-slate-600 dark:to-slate-700`}>
        {thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt={video.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center animate-pulse">
            <Video className="h-8 w-8 text-gray-400" />
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover:opacity-100">
          <Button
            size="sm"
            className="bg-white/90 text-gray-900 hover:bg-white"
            onClick={onPlay}
          >
            <Play className="mr-1 h-4 w-4" />
            Play
          </Button>
        </div>
      </div>
      <div className="p-3">
        <h4 className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">
          {video.title}
        </h4>
        <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
          <span>{video.creatorName}</span>
          <span>•</span>
          <span>{video.duration}</span>
          <span>•</span>
          <Badge
            variant="outline"
            className={`text-xs ${
              video.verifyStatus === "approved"
                ? "border-green-200 text-green-700"
                : video.verifyStatus === "pending"
                ? "border-yellow-200 text-yellow-700"
                : video.verifyStatus === "videoReview"
                ? "border-orange-200 text-orange-700"
                : "border-red-200 text-red-700"
            }`}
          >
            {video.verifyStatus === "videoReview" ? "Under Review" : video.verifyStatus}
          </Badge>
        </div>
        {video.verifyStatus !== "videoReview" && (
          <div className="mt-2">
            <Button
              size="sm"
              variant="outline"
              onClick={onRequestReview}
              className="w-full text-xs"
            >
              <Flag className="mr-1 h-3 w-3" />
              Ask for Review
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function CampaignDetails({ campaignId, onClose }: CampaignDetailsProps) {
  const [selectedVideoIndex, setSelectedVideoIndex] = useState<number | null>(null);
  
  const campaign = useQuery(api.campaigns.getCampaignById, { campaignId: campaignId as any });
  const joinedCreators = useQuery(api.campaigns.getJoinedCreatorsForCampaign, { campaignId: campaignId as any });
  const campaignVideos = useQuery(api.videoFeeds.getVideosByCampaign, { campaignId: campaignId as any });
  const requestReview = useMutation(api.videoFeeds.requestVideoReview);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-6xl overflow-y-auto rounded-lg bg-white dark:bg-slate-800">
        <div className="flex items-center justify-between border-b p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Campaign Details
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Campaign Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {campaign ? (
                  <>
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                          {campaign.title}
                        </h3>
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                          {campaign.description}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-lg bg-gray-50 p-4 dark:bg-slate-900">
                        <div>
                          <span className="text-xs font-medium uppercase tracking-wide text-gray-500">Price per Creator</span>
                          <p className="mt-1 font-medium text-emerald-600 dark:text-emerald-400">
                            {campaign.currency} {campaign.price.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs font-medium uppercase tracking-wide text-gray-500">Status</span>
                          <div className="mt-1">
                            <Badge className="bg-emerald-600 text-white">
                              {campaign.status}
                            </Badge>
                          </div>
                        </div>
                        <div>
                          <span className="text-xs font-medium uppercase tracking-wide text-gray-500">Created</span>
                          <p className="mt-1 font-medium">
                            {campaign.createdDate}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs font-medium uppercase tracking-wide text-gray-500">Valid Till</span>
                          <p className="mt-1 font-medium">
                            {campaign.validTillDate}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-lg border border-blue-100 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-900/20">
                        <span className="text-xs font-medium uppercase tracking-wide text-blue-600 dark:text-blue-400">Creator Slots</span>
                        <div className="mt-2 flex items-center gap-2">
                          <Users className="h-4 w-4 text-blue-500" />
                          <span className="font-medium text-blue-900 dark:text-blue-100">
                            {campaign.totalSlots - campaign.creatorsSlotRemaining}/{campaign.totalSlots} slots filled
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <span className="text-xs font-medium uppercase tracking-wide text-gray-500">Requirements</span>
                          <ul className="space-y-1">
                            {campaign.requirements.map((req, index) => (
                              <li
                                key={index}
                                className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300"
                              >
                                <span className="mt-1.5 h-1 w-1 flex-shrink-0 rounded-full bg-gray-500"></span>
                                <span>{req}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-2">
                          <span className="text-xs font-medium uppercase tracking-wide text-gray-500">Deliverables</span>
                          <ul className="space-y-1">
                            {campaign.deliverables.map((deliverable, index) => (
                              <li
                                key={index}
                                className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300"
                              >
                                <span className="mt-1.5 h-1 w-1 flex-shrink-0 rounded-full bg-gray-500"></span>
                                <span>{deliverable}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="py-4 text-center">
                    <div className="text-gray-500">Loading campaign details...</div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Video className="h-5 w-5" />
                  Campaign Videos
                </CardTitle>
              </CardHeader>
              <CardContent>
                {campaignVideos === undefined ? (
                  <div className="py-8 text-center">
                    <div className="text-sm text-gray-500">Loading videos...</div>
                  </div>
                ) : campaignVideos.length === 0 ? (
                  <div className="py-8 text-center">
                    <Video className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="mt-2 text-sm text-gray-500">
                      No videos uploaded yet
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {campaignVideos.map((video, index) => {
                      const aspectRatio = video.aspectRatio || '16:9';
                      const [width, height] = aspectRatio.split(':').map(Number);
                      const aspectClass = width / height > 1 ? 'aspect-video' : 'aspect-[9/16]';
                      
                      return (
                        <VideoThumbnail
                          key={video._id}
                          video={video}
                          aspectClass={aspectClass}
                          onPlay={() => setSelectedVideoIndex(index)}
                          onRequestReview={() => requestReview({ videoId: video._id })}
                        />
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Users className="h-4 w-4" />
                  Joined Creators {joinedCreators && `(${joinedCreators.length})`}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 pr-2" style={{ maxHeight: "480px", overflowY: "auto" }}>
                  {joinedCreators ? (
                    joinedCreators.length > 0 ? (
                      joinedCreators.map((creator) => (
                        <div
                          key={creator.id}
                          className="flex items-center gap-3 rounded-lg border p-3 dark:border-slate-600"
                        >
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                              {creator.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="truncate font-medium text-gray-900 dark:text-white">
                                  {creator.name}
                                </h4>
                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                  {creator.niche} • {creator.location}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-6 text-center">
                        <Users className="mx-auto mb-3 h-8 w-8 text-gray-400" />
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                          No Creators Yet
                        </h3>
                        <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                          Waiting for creators to join
                        </p>
                      </div>
                    )
                  ) : (
                    <div className="py-6 text-center">
                      <div className="mx-auto h-6 w-6 animate-spin rounded-full border-b-2 border-gray-900"></div>
                      <p className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                        Loading...
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      {/* Video Modal */}
      {selectedVideoIndex !== null && campaignVideos && (
        <VideoModal
          videos={campaignVideos}
          currentVideoIndex={selectedVideoIndex}
          onClose={() => setSelectedVideoIndex(null)}
          onVideoChange={setSelectedVideoIndex}
        />
      )}
    </div>
  );
}