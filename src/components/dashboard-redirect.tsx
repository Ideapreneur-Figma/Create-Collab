"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";

import { api } from "../../convex/_generated/api";

export function DashboardRedirect() {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  const userData = useQuery(
    api.users.getUserByClerkId,
    user?.id ? { clerkId: user.id } : "skip"
  );

  const brandData = useQuery(
    api.brands.getBrandByClerkId,
    user?.id ? { clerkId: user.id } : "skip"
  );

  const creatorData = useQuery(
    api.creators.getCreatorByClerkId,
    user?.id ? { clerkId: user.id } : "skip"
  );

  useEffect(() => {
    if (
      !isLoaded ||
      !user ||
      userData === undefined ||
      brandData === undefined
    ) {
      return;
    }

    // Wait for creatorData to load (can be null if not found)
    if (userData?.roles.includes("creator") && creatorData === undefined) {
      return;
    }

    // If user doesn't exist in our database, redirect to sign up
    if (!userData) {
      router.push("/sign-up");
      return;
    }

    // Check if user has brand role and has a brand
    if (userData.roles.includes("brand") && brandData) {
      router.push("/brand/feed");
      return;
    }

    // Check if user has brand role but no brand (needs onboarding)
    if (userData.roles.includes("brand") && !brandData) {
      router.push("/brand/onboarding?reset=true");
      return;
    }

    // Check if user has creator role
    if (userData.roles.includes("creator")) {
      // If creator data exists, go to dashboard
      if (creatorData) {
        router.push("/creator/feed");
        return;
      }
      // If no creator data, redirect to onboarding
      router.push("/creator/onboarding/step-1");
      return;
    }

    if (userData.roles.includes("moderator")) {
      router.push("/moderator/dashboard");
      return;
    }

    // Default fallback
    router.push("/sign-up");
  }, [isLoaded, user, userData, brandData, creatorData, router]);

  if (!isLoaded || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900"></div>
        <p className="mt-2 text-gray-600">Redirecting to your dashboard...</p>
      </div>
    </div>
  );
}
