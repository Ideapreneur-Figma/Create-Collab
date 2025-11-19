"use client";

import { useMemo, useState } from "react";

import {
  CheckCircle,
  Clock,
  MapPin,
  MessageCircle,
  Play,
  Star,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { FaFacebook, FaInstagram, FaTiktok, FaYoutube } from "react-icons/fa";
import { useQuery } from "convex/react";
import { useUser } from "@clerk/nextjs";

import { api } from "../../../convex/_generated/api";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { MiniChat } from "./mini-chat";
import { ThemeToggle } from "./theme-toggle";
import { VideoModal } from "./video-modal";

// Document viewer component
function DocumentViewer({ fileId, title }: { fileId: string; title: string }) {
  const [isPDF, setIsPDF] = useState(false);
  const [imageError, setImageError] = useState(false);
  
  const documentUrl = useQuery(
    api.videoFeeds.getFileUrl,
    { fileId: fileId as any }
  );
  
  // Check if it's a PDF by trying to load as image first
  const handleImageError = () => {
    setImageError(true);
    setIsPDF(true);
  };
  
  const handleImageLoad = () => {
    setImageError(false);
    setIsPDF(false);
  };
  
  return (
    <div className="aspect-[3/2] rounded-lg border border-gray-200 dark:border-slate-600 overflow-hidden bg-gray-50 dark:bg-slate-700">
      {documentUrl ? (
        isPDF || imageError ? (
          <div className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors" onClick={() => window.open(documentUrl, '_blank')}>
            <div className="text-4xl mb-2">📄</div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 text-center px-2">{title}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Click to view document</p>
          </div>
        ) : (
          <img 
            src={documentUrl} 
            alt={title}
            className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform"
            onClick={() => window.open(documentUrl, '_blank')}
            onError={handleImageError}
            onLoad={handleImageLoad}
          />
        )
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-center text-gray-500 dark:text-slate-400">
            <div className="animate-spin h-6 w-6 border-b-2 border-gray-900 dark:border-white mx-auto mb-2"></div>
            <p className="text-sm">Loading document...</p>
          </div>
        </div>
      )}
    </div>
  );
}

// Separate component for video thumbnail to avoid hook issues
function VideoThumbnailCard({ video, index, onVideoClick }: {
  video: any;
  index: number;
  onVideoClick: (index: number) => void;
}) {
  const thumbnailQuery = useQuery(
    api.videoFeeds.getFileUrl,
    video.thumbnailFileId ? { fileId: video.thumbnailFileId } : "skip"
  );
  
  return (
    <div
      className="group cursor-pointer rounded-lg border border-gray-200 p-4 transition-all duration-200 hover:border-emerald-300 hover:shadow-md dark:border-slate-600 dark:hover:border-emerald-600"
      onClick={() => onVideoClick(index)}
    >
      <div className="mb-3 relative aspect-[9/16] rounded-lg overflow-hidden bg-gradient-to-br from-gray-200 to-gray-300 dark:from-slate-600 dark:to-slate-500">
        {thumbnailQuery ? (
          <img 
            src={thumbnailQuery} 
            alt={video.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="mb-2 text-3xl">🎬</div>
              <div className="text-sm text-gray-500 dark:text-slate-400">
                {video.duration}
              </div>
            </div>
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
          <Play className="h-8 w-8 text-white" />
        </div>
      </div>
      <h4 className="mb-2 font-medium text-gray-900 dark:text-white">
        {video.title}
      </h4>
      <div className="flex items-center justify-between text-sm text-gray-500 dark:text-slate-400">
        <span>{video.views} views</span>
        <span>{video.likes} likes</span>
        <span>{new Date(video.uploadedAt).toLocaleDateString()}</span>
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
        <span className={`px-2 py-1 rounded ${
          video.type === 'public' 
            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
            : 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
        }`}>
          {video.type}
        </span>
        <span>{video.category}</span>
      </div>
    </div>
  );
}

interface CreatorVideo {
  id: number;
  title: string;
  thumbnail: string;
  duration: string;
  views: string;
  likes: string;
  uploadedAt: string;
}

interface PricingTier {
  type: "fixed" | "range";
  amount?: number;
  min?: number;
  max?: number;
}

interface CreatorPricing {
  "15sec": PricingTier;
  "30sec": PricingTier;
  "60sec": PricingTier;
  "1-5min": PricingTier;
  "5min+": PricingTier;
}

interface Creator {
  id: number;
  name: string;
  avatar: string;
  followers: string;
  following: string;
  niche: string;
  email: string;
  bio: string;
  socialLinks: string[];
  pricing: CreatorPricing;
  shippingAddress: string;
  profileCompletion: string;
  status: "pending" | "approved" | "rejected" | "blocked";
  verified: boolean;
  panCard: string;
  paymentVerification: {
    khalti: string;
    esewa: string;
    verified: boolean;
  };
  creatorScore: number;
  location: {
    city: string;
    state: string;
    country: string;
    district?: string;
    province?: string;
    coordinates?: { lat: number; lng: number };
  };
  engagement: string;
  videos: CreatorVideo[];
}

interface CreatorProfileReviewProps {
  creator: any;
  onApprove: (creatorId: string) => void;
  onReject: (creatorId: string) => void;
  onClose: () => void;
}

export function CreatorProfileReview({
  creator,
  onApprove,
  onReject,
  onClose,
}: CreatorProfileReviewProps) {
  const [showChat, setShowChat] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const { user } = useUser();
  
  // Fetch creator's videos
  const creatorVideos = useQuery(
    api.creators.getCreatorVideos,
    { creatorId: creator.clerkId }
  );
  
  // Fetch creator's profile picture
  const profilePictureUrl = useQuery(
    api.creators.getCreatorProfilePicture,
    { creatorId: creator.clerkId }
  );
  
  // Get Clerk user data for fallback avatar
  const clerkUser = useQuery(
    api.users.getUserByClerkIdForModerator,
    { clerkId: creator.clerkId }
  );
  
  // Fetch all video thumbnails at once
  const videoThumbnails = useMemo(() => {
    if (!creatorVideos) return {};
    return creatorVideos.reduce((acc, video) => {
      if (video.thumbnailFileId) {
        acc[video._id] = video.thumbnailFileId;
      }
      return acc;
    }, {} as Record<string, string>);
  }, [creatorVideos]);
  
  // Calculate profile completion percentage
  const calculateProfileCompletion = () => {
    let filledFields = 0;
    const totalFields = 18; // Updated total count
    
    // Basic info (6 fields)
    if (creator.name?.trim()) filledFields++;
    if (creator.email?.trim()) filledFields++;
    if (creator.bio?.trim()) filledFields++;
    if (creator.niche?.trim()) filledFields++;
    if (creator.panCard?.trim()) filledFields++;
    if (creator.phoneNumber?.trim()) filledFields++;
    
    // Legal info (1 field)
    if (creator.legalName?.trim()) filledFields++;
    
    // Location (2 fields)
    if (creator.location?.city?.trim()) filledFields++;
    if (creator.location?.country?.trim()) filledFields++;
    
    // Payment (1 field)
    if (creator.paymentId?.trim()) filledFields++;
    
    // Documents (3 fields)
    if (creator.profilePictureFileId) filledFields++;
    if (creator.nationalIdFileId) filledFields++;
    if (creator.panCardDocumentFileId) filledFields++;
    
    // Pricing (5 fields - check if each tier has valid pricing)
    const pricingTiers = ['sec15', 'sec30', 'sec60', 'min1to5', 'min5plus'];
    pricingTiers.forEach(tier => {
      const pricing = creator.pricing?.[tier];
      if (pricing) {
        if (pricing.type === 'fixed' && pricing.amount > 0) filledFields++;
        else if (pricing.type === 'range' && pricing.min > 0 && pricing.max > 0) filledFields++;
      }
    });
    
    const percentage = Math.round((filledFields / totalFields) * 100);
    
    return {
      percentage,
      status: percentage >= 90 ? 'Complete' : percentage >= 70 ? 'Good' : percentage >= 50 ? 'Fair' : 'Incomplete',
      color: percentage >= 90 
        ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
        : percentage >= 70
        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
        : percentage >= 50
        ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
        : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
    };
  };
  
  const profileCompletion = calculateProfileCompletion();

  const statusColors = {
    pending:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300",
    approved:
      "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
    rejected: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300",
    blocked: "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300",
  } as const;

  const getStatusColor = (status: string) =>
    statusColors[status as keyof typeof statusColors] || statusColors.blocked;







  const formatPricing = (pricing: {
    type: "fixed" | "range";
    amount?: number;
    min?: number;
    max?: number;
  }) => {
    if (pricing.type === "fixed") {
      return `Rs ${pricing.amount}`;
    } else {
      return `Rs ${pricing.min}${pricing.max !== pricing.min ? ` - ${pricing.max}` : ""}`;
    }
  };



  const toggleChat = () => {
    setShowChat(!showChat);
  };

  return (
    <div className="animate-in fade-in fixed inset-0 z-50 flex items-start justify-center bg-gradient-to-b from-black/10 via-black/20 to-black/30 p-4 pt-8 backdrop-blur-sm duration-300">
      <div className="animate-in slide-in-from-top-4 relative max-h-[90vh] w-full max-w-7xl scale-100 transform overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl transition-all duration-300 hover:scale-[1.02] dark:border-slate-600 dark:bg-slate-800">
        {/* 3D Depth Effect */}
        <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-white via-gray-50 to-gray-100 opacity-30 dark:from-slate-800 dark:via-slate-700 dark:to-slate-600"></div>
        <div className="relative z-10">
          <div className="p-6">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-blue-400 to-purple-500 text-lg font-semibold text-white">
                  👤
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Creator Profile Review: {creator.name}
                  </h2>
                  <p className="text-gray-600 dark:text-slate-300">
                    {creator.niche} • {creator.followers} followers
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative z-30">
                  <ThemeToggle />
                </div>
                <Badge className={getStatusColor(creator.verifyStatus)}>
                  {creator.verifyStatus.charAt(0).toUpperCase() +
                    creator.verifyStatus.slice(1)}
                </Badge>
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="flex items-center gap-2 rounded-xl border-gray-300 bg-gray-100 px-4 text-gray-700 transition-all duration-200 hover:border-gray-400 hover:bg-gray-200 dark:border-white/30 dark:bg-white/10 dark:text-white dark:hover:border-white/50 dark:hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                  Close
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Main Content - Left Column */}
              <div className="space-y-6 lg:col-span-2">
                {/* Creator Card with Pricing */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <Users className="h-5 w-5" />
                      Creator Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-start gap-6">
                      {/* Avatar and Basic Info */}
                      <div className="flex flex-col items-center gap-3">
                        <Avatar className="h-24 w-24">
                          {profilePictureUrl ? (
                            <AvatarImage src={profilePictureUrl} alt={creator.name} />
                          ) : clerkUser?.avatar ? (
                            <AvatarImage src={clerkUser.avatar} alt={creator.name} />
                          ) : null}
                          <AvatarFallback className="bg-gradient-to-r from-blue-400 to-purple-500 text-2xl font-bold text-white">
                            {creator.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="text-center">
                          <Badge
                            variant={creator.verified ? "default" : "secondary"}
                            className={creator.verified ? "bg-green-600" : ""}
                          >
                            {creator.verified ? "Verified" : "Unverified"}
                          </Badge>
                        </div>
                      </div>

                      {/* Creator Details */}
                      <div className="flex-1 space-y-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                            {creator.name}
                          </h3>
                          <p className="text-gray-600 dark:text-slate-300">
                            {creator.email}
                          </p>
                        </div>

                        <div>
                          <p className="text-gray-700 dark:text-slate-300">
                            {creator.bio}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                            <div>
                              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                                Followers
                              </label>
                              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                {creator.followers}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                            <div>
                              <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                                Following
                              </label>
                              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                {creator.following}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                          <span className="text-sm text-gray-600 dark:text-slate-400">
                            {creator.location.city}, {creator.location.state},{" "}
                            {creator.location.country}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Star className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                          <span className="text-sm text-gray-600 dark:text-slate-400">
                            {creator.engagement} engagement rate
                          </span>
                        </div>

                        {/* Video Pricing Section - Compact */}
                        <div className="border-t pt-4">
                          <div className="mb-3 flex items-center gap-2">
                            <Clock className="h-4 w-4 text-gray-400 dark:text-slate-500" />
                            <span className="text-sm font-medium text-gray-700 dark:text-slate-300">
                              Video Pricing
                            </span>
                          </div>
                          <div className="grid grid-cols-5 gap-2">
                            {['sec15', 'sec30', 'sec60', 'min1to5', 'min5plus'].map(
                              (duration) => {
                                const pricing = creator.pricing[duration];
                                const displayDuration = {
                                  sec15: '15sec',
                                  sec30: '30sec', 
                                  sec60: '60sec',
                                  min1to5: '1-5min',
                                  min5plus: '5min+'
                                }[duration];
                                
                                return (
                                  <div
                                    key={duration}
                                    className="rounded border border-gray-200 p-2 text-center dark:border-slate-600"
                                  >
                                    <div className="mb-1 text-xs font-medium text-gray-700 dark:text-slate-300">
                                      {displayDuration}
                                    </div>
                                    <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                      {pricing ? formatPricing(pricing) : 'N/A'}
                                    </div>
                                  </div>
                                );
                              }
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Documents Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <div className="h-5 w-5 text-gray-400 dark:text-slate-500">📄</div>
                      Identity Documents
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {/* National ID Document */}
                      <div className="space-y-2">
                        <h4 className="font-medium text-gray-900 dark:text-white">National ID</h4>
                        {creator.nationalIdFileId ? (
                          <DocumentViewer
                            fileId={creator.nationalIdFileId}
                            title="National ID Document"
                          />
                        ) : (
                          <div className="aspect-[3/2] rounded-lg border-2 border-dashed border-gray-300 dark:border-slate-600 flex items-center justify-center">
                            <div className="text-center text-gray-500 dark:text-slate-400">
                              <div className="text-2xl mb-2">📄</div>
                              <p className="text-sm">No document uploaded</p>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* PAN Card Document */}
                      <div className="space-y-2">
                        <h4 className="font-medium text-gray-900 dark:text-white">PAN Card</h4>
                        {creator.panCardDocumentFileId ? (
                          <DocumentViewer
                            fileId={creator.panCardDocumentFileId}
                            title="PAN Card Document"
                          />
                        ) : (
                          <div className="aspect-[3/2] rounded-lg border-2 border-dashed border-gray-300 dark:border-slate-600 flex items-center justify-center">
                            <div className="text-center text-gray-500 dark:text-slate-400">
                              <div className="text-2xl mb-2">📄</div>
                              <p className="text-sm">No document uploaded</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Videos Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <Play className="h-5 w-5" />
                      Creator Videos ({creatorVideos?.length || 0})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {creatorVideos === undefined ? (
                        <div className="col-span-2 text-center py-4">
                          <div className="mx-auto h-6 w-6 animate-spin rounded-full border-b-2 border-gray-900"></div>
                          <p className="mt-2 text-sm text-gray-600">Loading videos...</p>
                        </div>
                      ) : creatorVideos.length > 0 ? (
                        creatorVideos.map((video, index) => (
                          <VideoThumbnailCard
                            key={video._id}
                            video={video}
                            index={index}
                            onVideoClick={(videoIndex) => {
                              setCurrentVideoIndex(videoIndex);
                              setShowVideoModal(true);
                            }}
                          />
                        ))
                      ) : (
                        <div className="col-span-2 text-center py-8">
                          <p className="text-gray-600 dark:text-gray-400">No videos uploaded yet</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Sidebar */}
              <div className="space-y-6">
                {/* Profile Status */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-gray-900 dark:text-white">
                      Profile Status
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Completion
                      </span>
                      <Badge className={profileCompletion.color}>
                        {profileCompletion.status} ({profileCompletion.percentage}%)
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Verification
                      </span>
                      <Badge
                        className={creator.verifyStatus === 'verified' ? 'bg-green-600' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'}
                      >
                        {creator.verifyStatus}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Address */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-gray-900 dark:text-white">
                      Address
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-1 h-4 w-4 text-gray-400 dark:text-slate-500" />
                      <div className="text-sm text-gray-700 dark:text-slate-300">
                        <p>{creator.location.street}</p>
                        <p>{creator.location.city}, {creator.location.district}</p>
                        <p>{creator.location.province}, {creator.location.country}</p>
                        <p>{creator.location.zipCode}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Social Platforms */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-gray-900 dark:text-white">
                      Social Platforms
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-3">
                      {Object.entries(creator.socialPlatforms).map(([platform, enabled]) => (
                        <div
                          key={platform}
                          className={`rounded-lg border p-3 text-center ${
                            enabled 
                              ? 'border-green-300 bg-green-50 dark:border-green-600 dark:bg-green-900/20' 
                              : 'border-gray-200 bg-gray-50 dark:border-slate-600 dark:bg-slate-700'
                          }`}
                        >
                          <div className="mb-1 text-lg">
                            {platform === 'instagram' && '📷'}
                            {platform === 'facebook' && '📘'}
                            {platform === 'tiktok' && '🎵'}
                            {platform === 'youtube' && '📺'}
                          </div>
                          <div className="text-xs font-medium capitalize text-gray-900 dark:text-white">
                            {platform}
                          </div>
                          <div className={`text-xs ${
                            enabled ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-slate-400'
                          }`}>
                            {enabled ? 'Connected' : 'Not Connected'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Legal Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-gray-900 dark:text-white">
                      Legal Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Legal Name
                      </span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {creator.legalName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        PAN Card
                      </span>
                      <span className="font-mono text-sm text-gray-900 dark:text-white">
                        {creator.panCard}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Phone Number
                      </span>
                      <span className="text-sm text-gray-900 dark:text-white">
                        {creator.phoneNumber}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Payment Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-gray-900 dark:text-white">
                      Payment Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-slate-400">
                        Payment ID
                      </span>
                      <span className="font-mono text-sm text-gray-900 dark:text-white">
                        {creator.paymentId || 'Not provided'}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                {creator.verifyStatus === "pending" && (
                  <Card>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <Button
                          onClick={() => {
                            try {
                              onApprove(creator._id);
                            } catch {
                              // Handle approval error silently
                            }
                          }}
                          variant="emerald"
                          className="w-full"
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Approve Creator
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => {
                            try {
                              onReject(creator._id);
                            } catch {
                              // Handle rejection error silently
                            }
                          }}
                          className="w-full"
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Reject Creator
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

      {/* Floating Chat Button */}
      <Button
        className="fixed right-6 bottom-6 h-16 w-16 rounded-full bg-emerald-500 p-0 shadow-lg transition-all duration-200 hover:scale-110 hover:bg-emerald-600"
        onClick={toggleChat}
      >
        <MessageCircle className="h-8 w-8 text-white" />
      </Button>

      {/* Mini Chat Component */}
      {showChat && (
        <MiniChat
          creatorName={creator.name}
          creatorAvatar={creator.avatar}
          onClose={() => setShowChat(false)}
        />
      )}
      
      {/* Video Modal */}
      {showVideoModal && creatorVideos && creatorVideos.length > 0 && (
        <VideoModal
          videos={creatorVideos}
          currentVideoIndex={currentVideoIndex}
          onClose={() => setShowVideoModal(false)}
          onVideoChange={setCurrentVideoIndex}
        />
      )}
    </div>
  );
}
