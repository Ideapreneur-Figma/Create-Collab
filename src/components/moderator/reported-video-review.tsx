import { useState } from "react";

import { useQuery } from "convex/react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle,
  EyeOff,
  FileText,
  Flag,
  Image as ImageIcon,
  Play,
  Shield,
  Users,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HLSVideoPlayer } from "@/components/user-ui/hls-video-player";

import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";

interface ReportedVideo {
  _id: string;
  title: string;
  description?: string;
  thumbnailFileId?: string;
  creatorName: string;
  creatorAvatar: string;
  verifyStatus?: "pending" | "approved" | "reported" | "rejected";
  uploadedAt: number;
  videoUrl: string;
  aspectRatio: string;
  duration: string;
  category: string;
  type: "public" | "campaign";
}

interface ReportedVideoReviewProps {
  video: ReportedVideo;
  onHideVideo: (videoId: string) => void;
  onDismissReport: (videoId: string) => void;
  onClose: () => void;
}

export function ReportedVideoReview({
  video,
  onHideVideo,
  onDismissReport,
  onClose,
}: ReportedVideoReviewProps) {
  const [selectedThumbnail, setSelectedThumbnail] = useState(0);
  const [expandedReports, setExpandedReports] = useState(false);

  // Mock thumbnails (in real app, these would be generated from the video)
  const thumbnails = [
    "/api/placeholder/300/400",
    "/api/placeholder/300/400",
    "/api/placeholder/300/400",
    "/api/placeholder/300/400",
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300";
      case "reviewed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300";
      case "dismissed":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
      case "hidden":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Politics":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300";
      case "Dance":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300";
      case "Product Review":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
    }
  };

  const getVideoLayoutIcon = (layout: string) => {
    return layout === "9:16" ? "📱" : "🖥️";
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300";
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300";
      case "high":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
    }
  };





  return (
    <div className="animate-in fade-in fixed inset-0 z-50 flex items-start justify-center bg-gradient-to-b from-black/10 via-black/20 to-black/30 p-4 pt-8 backdrop-blur-sm duration-300">
      <div className="animate-in slide-in-from-top-4 relative max-h-[90vh] w-full max-w-7xl scale-100 transform overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl transition-all duration-300 hover:scale-[1.02] dark:border-slate-600 dark:bg-slate-800">
        {/* 3D Depth Effect */}
        <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-white via-gray-50 to-gray-100 opacity-50 dark:from-slate-800 dark:via-slate-700 dark:to-slate-600"></div>
        <div className="relative z-10">
          <div className="p-6">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-red-400 to-orange-500 text-lg font-semibold text-white">
                  🚫
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Reported Video Review: {video.title}
                  </h2>
                  <p className="text-gray-600 dark:text-slate-300">
                    Creator: {video.creatorName}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge className={getStatusColor(video.verifyStatus || 'reported')}>
                  {(video.verifyStatus || 'reported').charAt(0).toUpperCase() + (video.verifyStatus || 'reported').slice(1)}
                </Badge>
                <Button variant="outline" onClick={onClose}>
                  Close
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Main Content - Left Column */}
              <div className="space-y-6 lg:col-span-2">
                {/* Video Player */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <Play className="h-5 w-5" />
                      Video Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <VideoPlayerWrapper video={video} />
                  </CardContent>
                </Card>

                {/* Video Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <FileText className="h-5 w-5" />
                      Video Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                        {video.title}
                      </h3>
                      <p className="leading-relaxed text-gray-700 dark:text-slate-300">
                        {video.description || 'No description provided'}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">
                          {getVideoLayoutIcon(video.aspectRatio)}
                        </span>
                        <div>
                          <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                            Video Layout
                          </label>
                          <p className="text-sm text-gray-900 dark:text-white">
                            {video.aspectRatio}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                        <div>
                          <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                            Uploaded
                          </label>
                          <p className="text-sm text-gray-900 dark:text-white">
                            {new Date(video.uploadedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Tags */}
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">
                        Tags
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600 dark:bg-slate-700 dark:text-slate-300">
                          #{video.category}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Thumbnail Selection */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <ImageIcon className="h-5 w-5" />
                      Choose Thumbnail
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-4 gap-3">
                      {thumbnails.map((thumbnail, index) => (
                        <div
                          key={index}
                          className={`relative cursor-pointer overflow-hidden rounded-lg border-2 transition-all duration-200 ${
                            selectedThumbnail === index
                              ? "border-emerald-500 ring-2 ring-emerald-200 dark:ring-emerald-800"
                              : "border-gray-200 hover:border-gray-300 dark:border-slate-600 dark:hover:border-slate-500"
                          }`}
                          onClick={() => setSelectedThumbnail(index)}
                        >
                          <div className="flex aspect-[9/16] w-full items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
                            <div className="text-center">
                              <div className="mb-1 text-2xl">🎬</div>
                              <div className="text-xs text-gray-500 dark:text-slate-400">
                                Thumbnail {index + 1}
                              </div>
                            </div>
                          </div>
                          {selectedThumbnail === index && (
                            <div className="absolute top-2 right-2 rounded-full bg-emerald-500 p-1 text-white">
                              <CheckCircle className="h-3 w-3" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Sidebar */}
              <div className="space-y-6">
                {/* Reporting Metrics */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg text-gray-900 dark:text-white">
                      <Flag className="h-5 w-5" />
                      Reporting Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Status
                      </span>
                      <Badge variant="destructive">
                        Reported
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Reported On
                      </span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {new Date(video.uploadedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Category
                      </span>
                      <Badge className={getCategoryColor(video.category)}>
                        {video.category}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Reports List */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg text-gray-900 dark:text-white">
                      <AlertTriangle className="h-5 w-5" />
                      Report Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                      <p className="text-sm text-red-700">
                        This video has been reported and requires review.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Creator Info */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-gray-900 dark:text-white">
                      Creator Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4 flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-gradient-to-r from-blue-400 to-purple-500 text-sm font-bold text-white">
                          {video.creatorAvatar}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                          {video.creatorName}
                        </h4>
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400">
                          <Flag className="h-3 w-3" />
                          <span>Reported Content</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Video Properties */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-gray-900 dark:text-white">
                      Video Properties
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Layout
                      </span>
                      <div className="flex items-center gap-1">
                        <span className="text-lg">
                          {getVideoLayoutIcon(video.aspectRatio)}
                        </span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {video.aspectRatio}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Duration
                      </span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {video.duration}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Status
                      </span>
                      <Badge className={getStatusColor(video.verifyStatus || 'reported')}>
                        {(video.verifyStatus || 'reported').charAt(0).toUpperCase() +
                          (video.verifyStatus || 'reported').slice(1)}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                {(video.verifyStatus || 'reported') === "reported" && (
                  <Card>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <Button
                          onClick={() => onHideVideo(video._id)}
                          variant="destructive"
                          className="w-full"
                        >
                          <EyeOff className="mr-2 h-4 w-4" />
                          Hide Video
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => onDismissReport(video._id)}
                          className="w-full"
                        >
                          <Shield className="mr-2 h-4 w-4" />
                          Dismiss Report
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

// Video player wrapper that fetches video data like in the feed
function VideoPlayerWrapper({ video }: { video: ReportedVideo }) {
  // Get video data including HLS URLs
  const videoData = useQuery(
    api.videoFeeds.getVideoById,
    { id: video._id as Id<"videoFeeds"> }
  );

  // Get the actual file URL from Convex (for non-transcoded videos)
  const fileUrl = useQuery(
    api.videoFeeds.getFileUrl,
    videoData?.videoFileId ? { fileId: videoData.videoFileId } : "skip"
  );

  if (!videoData) {
    return (
      <div className="flex aspect-video items-center justify-center bg-gray-100 dark:bg-slate-600">
        <div className="text-center">
          <div className="mb-2 text-4xl">⏳</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Loading video...</div>
        </div>
      </div>
    );
  }

  const actualVideoUrl = fileUrl || video.videoUrl;

  return (
    <HLSVideoPlayer
      videoId={video._id}
      hlsUrls={videoData.hlsUrls}
      fallbackUrl={actualVideoUrl}
      title={video.title}
      autoPlay={false}
      className={video.aspectRatio === "9:16" ? "mx-auto aspect-[9/16] max-h-[600px]" : "aspect-video"}
    />
  );
}
