"use client";

import { useQuery } from "convex/react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HLSVideoPlayer } from "@/components/user-ui/hls-video-player";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";

interface Video {
  _id: string;
  title: string;
  videoUrl: string;
  duration: string;
  views: string | number;
  likes: string | number;
  uploadedAt: string | number;
  category: string;
  type: "public" | "campaign";
  thumbnailFileId?: string;
  videoFileId?: string;
}

interface VideoModalProps {
  videos: Video[];
  currentVideoIndex: number;
  onClose: () => void;
  onVideoChange: (index: number) => void;
}

export function VideoModal({ videos, currentVideoIndex, onClose, onVideoChange }: VideoModalProps) {
  const currentVideo = videos[currentVideoIndex];
  
  // Get video data including HLS URLs
  const videoData = useQuery(
    api.videoFeeds.getVideoById,
    currentVideo ? { id: currentVideo._id as Id<"videoFeeds"> } : "skip"
  );

  // Get the actual file URL from Convex (for non-transcoded videos)
  const fileUrl = useQuery(
    api.videoFeeds.getFileUrl,
    videoData?.videoFileId ? { fileId: videoData.videoFileId } : "skip"
  );
  
  if (!currentVideo) return null;

  // Get HLS URLs from storage IDs
  const hlsStorageId =
    videoData?.isTranscoded && videoData?.hlsUrls
      ? videoData.hlsUrls.p720 ||
        videoData.hlsUrls.p480 ||
        videoData.hlsUrls.p360
      : null;

  // Use our HLS API to serve files with proper content-type
  const hlsUrl = hlsStorageId ? `/api/hls?id=${hlsStorageId}` : null;

  // Only support videos from our DB (no YouTube/TikTok)
  const actualVideoUrl =
    videoData?.isTranscoded && hlsUrl ? hlsUrl : fileUrl || currentVideo.videoUrl;

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Close Button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onClose}
        className="absolute top-4 right-4 z-10 text-white hover:bg-white/20"
      >
        <X className="h-6 w-6" />
      </Button>
      
      {/* Video Container */}
      <div className="relative flex h-full items-center justify-center">
        {/* Video */}
        <div className="relative mx-auto w-full max-w-sm bg-black aspect-[9/16]">
          {videoData?.isTranscoded && videoData?.hlsUrls ? (
            // Play transcoded video with HLS player
            <div className="absolute inset-0">
              <HLSVideoPlayer
                videoId={currentVideo._id}
                hlsUrls={videoData.hlsUrls}
                fallbackUrl={actualVideoUrl}
                title={currentVideo.title}
                autoPlay={true}
                className="h-full w-full"
              />
            </div>
          ) : actualVideoUrl ? (
            // Regular video using HLS player
            <div className="absolute inset-0">
              <HLSVideoPlayer
                videoId={currentVideo._id}
                fallbackUrl={actualVideoUrl}
                title={currentVideo.title}
                autoPlay={true}
                className="h-full w-full"
              />
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
              <div className="text-center text-white">
                <div className="mb-4 text-6xl">🎬</div>
                <p className="text-lg">{currentVideo.title}</p>
                <p className="mt-2 text-sm opacity-70">{currentVideo.duration}</p>
              </div>
            </div>
          )}
        </div>
        
        {/* Video Info */}
        <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/80 to-transparent p-4">
          <div className="text-white">
            <h3 className="text-lg font-semibold mb-2">{currentVideo.title}</h3>
            <div className="flex items-center gap-4 text-sm text-white/70">
              <span>{typeof currentVideo.views === 'number' ? currentVideo.views.toLocaleString() : currentVideo.views} views</span>
              <span>{typeof currentVideo.likes === 'number' ? currentVideo.likes.toLocaleString() : currentVideo.likes} likes</span>
              <span>{currentVideo.category}</span>
              <span className="capitalize">{currentVideo.type}</span>
            </div>
          </div>
        </div>
        
        {/* Video Navigation */}
        {videos.length > 1 && (
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex flex-col gap-2 max-h-96 overflow-y-auto">
            {videos.map((video, index) => (
              <button
                key={video._id}
                onClick={() => onVideoChange(index)}
                className={`flex-shrink-0 w-16 aspect-[9/16] rounded border-2 transition-all ${
                  index === currentVideoIndex 
                    ? 'border-white' 
                    : 'border-transparent hover:border-gray-400'
                }`}
              >
                <div className="w-full h-full bg-gray-800 rounded flex items-center justify-center text-white text-xs p-1">
                  {video.title.substring(0, 10)}...
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}