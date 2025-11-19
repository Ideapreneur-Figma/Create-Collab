"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";

import { AuthGuard } from "@/components/auth-guard";
import { CreatorDashboard } from "@/components/creator/creator-dashboard";

import { api } from "../../../convex/_generated/api";

function CreatorPageContent() {
  const router = useRouter();
  const { user } = useUser();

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
    } else if (user && creatorData) {
      router.push("/creator/feed");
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

  return null;
}

export default function CreatorPage() {
  return (
    <AuthGuard>
      <CreatorPageContent />
    </AuthGuard>
  );
}