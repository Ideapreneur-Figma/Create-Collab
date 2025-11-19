"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";

import { api } from "../../convex/_generated/api";

interface BrandExistenceGuardProps {
  children: React.ReactNode;
  redirectTo?: string;
  allowExisting?: boolean;
  loadingComponent?: React.ReactNode;
}

export function BrandExistenceGuard({
  children,
  redirectTo = "/dashboard",
  allowExisting = false,
  loadingComponent,
}: BrandExistenceGuardProps) {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [shouldRender, setShouldRender] = useState<boolean | null>(null);

  // Check if user already has a brand
  const existingBrand = useQuery(
    api.brands.getBrandByClerkId,
    user ? { clerkId: user.id } : "skip"
  );

  // Get the Convex user record for proper ID resolution
  const convexUser = useQuery(
    api.users.getUserByClerkId,
    user ? { clerkId: user.id } : "skip"
  );

  useEffect(() => {
    if (!isLoaded) return;

    if (!user) {
      setShouldRender(false);
      return;
    }

    // If queries are still loading, wait
    if (existingBrand === undefined || convexUser === undefined) return;

    // If user has an existing brand
    if (existingBrand) {
      if (allowExisting) {
        setShouldRender(true);
      } else {
        setShouldRender(false);
        // Always redirect to main dashboard
        router.push("/dashboard");
      }
    } else {
      // User doesn't have a brand, allow access to onboarding
      setShouldRender(true);
    }
  }, [
    user,
    isLoaded,
    existingBrand,
    convexUser,
    allowExisting,
    redirectTo,
    router,
  ]);

  // Show loading while checking brand existence and user data
  if (
    !isLoaded ||
    shouldRender === null ||
    existingBrand === undefined ||
    convexUser === undefined
  ) {
    return (
      loadingComponent || (
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-emerald-600"></div>
        </div>
      )
    );
  }

  // Don't render children if user already has a brand (will redirect)
  if (!shouldRender) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-4xl">✅</div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
            Onboarding Already Complete
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            You have already completed the brand onboarding process.
          </p>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-500">
            Redirecting to your brand dashboard...
          </p>
        </div>
      </div>
    );
  }

  // Render children if user doesn't have a brand
  return <>{children}</>;
}

// Hook to check brand existence
export function useBrandExistence() {
  const { user } = useUser();

  const existingBrand = useQuery(
    api.brands.getBrandByClerkId,
    user ? { clerkId: user.id } : "skip"
  );

  const hasBrand = !!existingBrand;
  const isLoading = existingBrand === undefined;

  return {
    hasBrand,
    isLoading,
    brand: existingBrand,
  };
}
