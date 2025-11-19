"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";

import { AuthGuard } from "@/components/auth-guard";
import { BrandDashboard } from "@/components/brand/brand-dashboard";

import { api } from "../../../convex/_generated/api";

function BrandPageContent() {
  const router = useRouter();
  const { user } = useUser();

  const userData = useQuery(
    api.users.getUserByClerkId,
    user?.id ? { clerkId: user.id } : "skip"
  );

  const brandData = useQuery(
    api.brands.getBrandByUserId,
    userData?._id ? { userId: userData._id } : "skip"
  );

  // Redirect to feed by default - must be before any conditional returns
  useEffect(() => {
    if (user && userData && brandData) {
      router.push("/brand/feed");
    }
  }, [router, user, userData, brandData]);

  if (!user || userData === undefined || brandData === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!brandData || !userData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mb-4 text-4xl">🚫</div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900">
            Access Denied
          </h1>
          <p className="text-gray-600">
            You don&apos;t have permission to access this brand dashboard.
          </p>
        </div>
      </div>
    );
  }

  return null;
}

export default function BrandPage() {
  return (
    <AuthGuard>
      <BrandPageContent />
    </AuthGuard>
  );
}