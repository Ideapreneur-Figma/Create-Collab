"use client";

import { useParams } from "next/navigation";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";

import { AuthGuard } from "@/components/auth-guard";
import { BrandDashboard } from "@/components/brand/brand-dashboard";

import { api } from "../../../../convex/_generated/api";

function BrandSectionContent() {
  const params = useParams();
  const { user } = useUser();
  const section = params.section as string;

  const userData = useQuery(
    api.users.getUserByClerkId,
    user?.id ? { clerkId: user.id } : "skip"
  );

  const brandData = useQuery(
    api.brands.getBrandByUserId,
    userData?._id ? { userId: userData._id } : "skip"
  );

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

  return (
    <BrandDashboard brand={brandData} creator={userData} initialTab={section} />
  );
}

export default function BrandSectionPage() {
  return (
    <AuthGuard>
      <BrandSectionContent />
    </AuthGuard>
  );
}
