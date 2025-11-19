"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ThemeProvider } from "../theme-provider";
import { CampaignModeration } from "./campaign-moderation";
import { CreatorReviews } from "./creator-reviews";
import { DashboardOverview } from "./dashboard-overview";
import { Messages } from "./messages";
import { ModeratorManagement } from "./moderator-management";
import { ModeratorNavigation } from "./moderator-navigation";
import { BrandReviews } from "./reviews/brand-reviews";
import { BrandSearch } from "./search/brand-search";
import { CreatorSearch } from "./search/creator-search";
import { VideoModeration } from "./video-moderation";

interface ModeratorDashboardProps {
  initialSection?: string;
}

export function ModeratorDashboard({
  initialSection = "dashboard",
}: ModeratorDashboardProps) {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState(initialSection);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setActiveSection(initialSection);
  }, [initialSection]);

  const handleSectionChange = (section: string) => {
    router.push(`/moderator/${section}`);
  };

  const sectionComponents = {
    dashboard: DashboardOverview,
    creators: CreatorReviews,
    brands: BrandReviews,
    videos: VideoModeration,
    campaigns: CampaignModeration,
    moderators: ModeratorManagement,
    messages: Messages,
    search: CreatorSearch,
    "brand-list": BrandSearch,
    "creator-reviews": CreatorReviews,
    "brand-reviews": BrandReviews,
    "video-moderation": VideoModeration,
    "campaign-moderation": CampaignModeration,
    "moderator-management": ModeratorManagement,
    moderators: ModeratorManagement,
    "creator-list": CreatorSearch,
  } as const;

  const Component =
    sectionComponents[activeSection as keyof typeof sectionComponents] ||
    DashboardOverview;

  return (
    <ThemeProvider>
      <ModeratorNavigation
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
      >
        <div className="bg-white p-6 dark:bg-slate-800">
          <Component />
        </div>
      </ModeratorNavigation>
    </ThemeProvider>
  );
}
