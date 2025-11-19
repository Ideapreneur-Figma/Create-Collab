"use client";

import { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import Image from "next/image";

import { Calendar, Eye, MapPin, Users } from "lucide-react";

import { api } from "../../../convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface CreatorPublicVideo {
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



interface CreatorPublicVideoProps {
  onPreview: (video: CreatorPublicVideo) => void;
}

export function CreatorPublicVideo({ onPreview }: CreatorPublicVideoProps) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const videosPerPage = 15;
  
  // Fetch creator public videos from Convex
  const publicVideos = useQuery(api.videoFeeds.getCreatorPublicVideos);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300";
      case "approved":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300";
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Lifestyle":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300";
      case "Food & Travel":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300";
      case "Gaming":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300";
      case "Home & DIY":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300";
    }
  };

  const getVideoLayoutIcon = (layout: string) => {
    return layout === "9:16" ? "📱" : "🖥️";
  };

  const filteredVideos = (publicVideos || []).filter((video) => {
    const matchesStatus =
      statusFilter === "all" || video.verifyStatus === statusFilter;
    const matchesCategory =
      categoryFilter === "all" || video.category === categoryFilter;
    return matchesStatus && matchesCategory;
  });
  
  const formatTimeAgo = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  // Pagination logic
  const totalPages = Math.ceil(filteredVideos.length / videosPerPage);
  const startIndex = (currentPage - 1) * videosPerPage;
  const endIndex = startIndex + videosPerPage;
  const currentVideos = filteredVideos.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, categoryFilter]);

  const categories = [
    ...new Set((publicVideos || []).map((video) => video.category)),
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Creator Public Video Moderation
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Review and moderate public videos uploaded by creators
        </p>
      </div>

      {/* Filters */}
      <Card className="border-gray-200 bg-white dark:border-slate-600 dark:bg-slate-700">
        <CardHeader>
          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as CreatorPublicVideo["status"] | "all"
                  )
                }
                className="rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-transparent focus:ring-2 focus:ring-emerald-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-transparent focus:ring-2 focus:ring-emerald-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
              >
                <option value="all">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-sm">
                {(publicVideos || []).filter((v) => v.verifyStatus === "pending").length} Pending
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Loading State */}
      {publicVideos === undefined && (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="mx-auto h-6 w-6 animate-spin rounded-full border-b-2 border-gray-900 dark:border-white"></div>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Loading videos...</p>
          </CardContent>
        </Card>
      )}
      
      {/* Videos Grid */}
      {publicVideos && (
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {currentVideos.map((video) => (
            <Card
              key={video._id}
              className="group border-gray-200 bg-white transition-all duration-200 hover:shadow-lg dark:border-slate-600 dark:bg-slate-700"
            >
            <CardContent className="p-0">
              {/* Video Thumbnail */}
              <div className="relative">
                <ThumbnailImage 
                  thumbnailFileId={video.thumbnailFileId}
                  title={video.title}
                  aspectRatio={video.aspectRatio}
                />

                {/* Duration Badge */}
                <div className="absolute right-2 bottom-2 rounded bg-black/70 px-2 py-1 text-xs text-white">
                  {video.duration}
                </div>

                {/* Layout Indicator */}
                <div className="absolute top-2 left-2 flex items-center gap-1 rounded bg-white/90 px-2 py-1 text-xs text-black">
                  <span>{getVideoLayoutIcon(video.aspectRatio)}</span>
                  {video.aspectRatio}
                </div>

                {/* Preview Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-200 group-hover:bg-black/20 group-hover:opacity-100">
                  <Button
                    onClick={() => onPreview(video)}
                    variant="emerald"
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <Eye className="h-4 w-4" />
                    Preview
                  </Button>
                </div>
              </div>

              {/* Video Info */}
              <div className="p-4">
                {/* Title */}
                <h3 className="mb-2 line-clamp-2 font-semibold text-gray-900 dark:text-white">
                  {video.title}
                </h3>

                {/* Category & Tags */}
                <div className="mb-3 flex items-center gap-2">
                  <Badge className={getCategoryColor(video.category)}>
                    {video.category}
                  </Badge>
                </div>



                {/* Creator Info */}
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-blue-400 to-purple-500 text-xs font-semibold text-white">
                    {video.creatorAvatar}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                      {video.creatorName}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                      <Users className="h-3 w-3" />
                      <span>Public Video</span>
                    </div>
                  </div>
                </div>

                {/* Status & Upload Time */}
                <div className="flex items-center justify-between">
                  <Badge className={getStatusColor(video.verifyStatus || 'pending')}>
                    {(video.verifyStatus || 'pending').charAt(0).toUpperCase() +
                      (video.verifyStatus || 'pending').slice(1)}
                  </Badge>
                  <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                    <Calendar className="h-3 w-3" />
                    <span>{formatTimeAgo(video.uploadedAt)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </Button>

          <div className="flex items-center gap-1">
            {[...Array(totalPages)].map((_, i) => {
              const page = i + 1;
              return (
                <Button
                  key={page}
                  variant={currentPage === page ? "emerald" : "outline"}
                  size="sm"
                  onClick={() => handlePageChange(page)}
                  className="h-10 w-10"
                >
                  {page}
                </Button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}

      {/* Empty State */}
      {publicVideos && filteredVideos.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="mb-4 text-4xl">🎬</div>
            <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
              No public videos found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              No pending public videos to review at the moment.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Thumbnail component to handle image loading
function ThumbnailImage({ 
  thumbnailFileId, 
  title, 
  aspectRatio 
}: { 
  thumbnailFileId?: string; 
  title: string; 
  aspectRatio: string; 
}) {
  const thumbnailUrl = useQuery(
    api.videoFeeds.getFileUrl,
    thumbnailFileId ? { fileId: thumbnailFileId as any } : "skip"
  );

  if (thumbnailFileId && thumbnailUrl) {
    return (
      <div className="aspect-[9/16] w-full overflow-hidden rounded-t-lg bg-gray-100 dark:bg-slate-600">
        <Image
          src={thumbnailUrl}
          alt={`Thumbnail for ${title}`}
          width={300}
          height={533}
          className="h-full w-full object-cover"
          unoptimized
        />
      </div>
    );
  }

  // Fallback placeholder
  return (
    <div className="flex aspect-[9/16] w-full items-center justify-center rounded-t-lg bg-gradient-to-br from-gray-200 to-gray-300 dark:from-slate-600 dark:to-slate-700">
      <div className="text-center">
        <div className="mb-2 text-4xl">🎬</div>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Video Thumbnail
        </div>
      </div>
    </div>
  );
}
