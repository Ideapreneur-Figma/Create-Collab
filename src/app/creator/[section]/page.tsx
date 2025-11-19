"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";

import { AuthGuard } from "@/components/auth-guard";
import { CreatorDashboard } from "@/components/creator/creator-dashboard";

import { api } from "../../../../convex/_generated/api";

function CreatorSectionContent() {
  const params = useParams();
  const router = useRouter();
  const { user } = useUser();
  const section = params.section as string;

  const creatorData = useQuery(
    api.creators.getCreatorByClerkId,
    user?.id ? { clerkId: user.id } : "skip"
  );

  const profilePictureUrl = useQuery(
    api.files.getFileUrl,
    creatorData?.profilePictureFileId ? { storageId: creatorData.profilePictureFileId } : "skip"
  );

  useEffect(() => {
    if (user && creatorData === null) {
      router.push("/creator/onboarding/step-1");
    }
  }, [user, creatorData, router]);

  if (!user || creatorData === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!creatorData) {
    return null;
  }

  const creator = {
    id: 1,
    name: creatorData.name,
    email: creatorData.email,
    avatar: profilePictureUrl || user?.imageUrl || "/placeholder-avatar.jpg",
    bio: creatorData.bio || "No bio available",
    followers: "0",
    following: "0",
    posts: "0",
    verified: creatorData.verifyStatus === "verified" || false,
    location: { city: creatorData.location.city, country: creatorData.location.country },
    joinedDate: new Date(creatorData.createdAt).toLocaleDateString(),
    socialLinks: [
      ...(creatorData.socialPlatforms.instagram ? ["instagram.com/creator"] : []),
      ...(creatorData.socialPlatforms.facebook ? ["facebook.com/creator"] : []),
      ...(creatorData.socialPlatforms.tiktok ? ["tiktok.com/@creator"] : []),
      ...(creatorData.socialPlatforms.youtube ? ["youtube.com/@creator"] : []),
    ],
    niche: creatorData.niche,
    subNiches: creatorData.subNiches,
    creatorType: creatorData.creatorType,
    videos: [],
    engagement: "0%",
  };

  return <CreatorDashboard creator={creator} initialTab={section} />;
}

export default function CreatorSectionPage() {
  return (
    <AuthGuard>
      <CreatorSectionContent />
    </AuthGuard>
  );
}