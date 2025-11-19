"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Brand, User } from "../../../convex/types";
import { Feed } from "../creator/feed";
import { VideoPlayer } from "../creator/video-player";
import { Toast } from "../ui/toast";
import { BrandMobileNav } from "./brand-mobile-nav";
import { BrandChats } from "./chats/brand-chats";
import { CreateCampaign } from "./create-campaign/create-campaign";
import { BrandMyCampaigns } from "./my-campaigns/brand-my-campaigns";
import { BrandProfile } from "./profile/brand-profile";
import { CreatorSearch } from "./search/creator-search";
import { BrandUpload } from "./upload/brand-upload";
import { BrandWallet } from "./wallet/brand-wallet";

interface BrandDashboardProps {
  brand: Brand;
  creator: User;
  initialTab?: string;
}

interface Video {
  _id: string;
  title: string;
  videoUrl: string;
  videoFileId?: string;
  thumbnailUrl?: string;
  duration: string;
  views: string | number;
  likes: string | number;
  comments: string | number;
  shares: string | number;
  creatorId: string;
  creatorName: string;
  creatorAvatar: string;
  uploadedAt: string | number;
  aspectRatio: string;
  category: string;
  type: "public" | "campaign";
  campaignName?: string;
}

export function BrandDashboard({
  brand,
  creator,
  initialTab = "feed",
}: BrandDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [currentVideo, setCurrentVideo] = useState<Video | null>(null);
  const [showCreateCampaign, setShowCreateCampaign] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // Set active tab based on initialTab prop
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Prevent pull-to-refresh on mobile
  useEffect(() => {
    let touchStartY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touchY = e.touches[0].clientY;
      const touchDelta = touchY - touchStartY;

      // Prevent pull-to-refresh when at top of page and swiping down
      if (touchDelta > 0 && window.scrollY === 0) {
        e.preventDefault();
      }
    };

    document.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    document.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);

  const handleTabChange = (tab: string) => {
    if (tab === "create-campaign") {
      if (brand.verifyStatus !== "verified") {
        // Show verification required toast
        setShowToast(true);
        return;
      }
      setShowCreateCampaign(true);
    } else if (tab === "upload") {
      setShowUpload(true);
    } else {
      // Navigate to the appropriate route
      router.push(`/brand/${tab}`);
    }
  };

  const handleVideoClick = (video: Video) => {
    setCurrentVideo(video);
    setShowVideoPlayer(true);
  };

  const handleCloseVideoPlayer = () => {
    setShowVideoPlayer(false);
    setCurrentVideo(null);
  };

  const renderContent = () => {
    switch (activeTab) {
      case "feed":
        return <Feed onVideoClick={handleVideoClick} />;
      case "explore":
        return <CreatorSearch brandId={brand._id} />;
      case "my-campaigns":
        return <BrandMyCampaigns brandId={brand._id} isVerified={brand.verifyStatus === "verified"} />;
      case "chats":
        return <BrandChats brandId={brand._id} creatorId={creator._id} />;
      case "wallet":
        return <BrandWallet brandId={brand._id} />;
      case "profile":
        return <BrandProfile brand={brand} creator={creator} />;
      default:
        return <Feed onVideoClick={handleVideoClick} />;
    }
  };

  return (
    <div className="bg-background min-h-screen">
      {/* Navigation */}
      <BrandMobileNav
        activeTab={activeTab}
        onTabChange={handleTabChange}
        brandName={brand.companyName}
        creatorName={creator.name}
        isVerified={brand.verifyStatus === "verified"}
      />

      {/* Main Content */}
      <main className="overflow-y-auto pb-16 md:ml-64 md:pb-0">
        <div className="w-full">{renderContent()}</div>
      </main>

      {/* Video Player Modal */}
      {showVideoPlayer && currentVideo && (
        <VideoPlayer video={currentVideo} onClose={handleCloseVideoPlayer} />
      )}

      {/* Create Campaign Modal */}
      {showCreateCampaign && (
        <CreateCampaign
          brandId={brand._id}
          onClose={() => setShowCreateCampaign(false)}
        />
      )}

      {/* Brand Upload Modal */}
      {showUpload && (
        <BrandUpload
          brandName={brand.companyName}
          onClose={() => setShowUpload(false)}
        />
      )}

      {/* Verification Required Toast */}
      {showToast && (
        <Toast
          message="Verification Required"
          type="warning"
          duration={5000}
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}
