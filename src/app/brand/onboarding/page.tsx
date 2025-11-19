"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { AuthGuard } from "@/components/auth-guard";
import { BrandExistenceGuard } from "@/components/brand-existence-guard";

import { assignBrandRole } from "@/features/auth/actions/update-role";

function OnboardingContent() {
  const router = useRouter();

  useEffect(() => {
    assignBrandRole();
    router.push("/brand/onboarding/step-1");
  }, [router]);

  // Return a loading state while redirecting
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-emerald-600"></div>
    </div>
  );
}

export default function BrandOnboardingPage() {
  return (
    <AuthGuard>
      <BrandExistenceGuard>
        <OnboardingContent />
      </BrandExistenceGuard>
    </AuthGuard>
  );
}
