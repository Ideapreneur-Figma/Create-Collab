"use client";

import { AuthGuard } from "@/components/auth-guard";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function CreatorOnboardingPage() {
  const router = useRouter();
  const [redirecting, setRedirecting] = useState(true);

  useEffect(() => {
    // Add a small delay to ensure proper navigation
    const timer = setTimeout(() => {
      router.replace("/creator/onboarding/step-1");
    }, 100);

    // Set a timeout to prevent infinite loading
    const fallbackTimer = setTimeout(() => {
      if (redirecting) {
        console.warn("Redirect timeout, forcing navigation");
        window.location.href = "/creator/onboarding/step-1";
      }
    }, 3000);

    return () => {
      clearTimeout(timer);
      clearTimeout(fallbackTimer);
    };
  }, [router, redirecting]);

  // Show a loading state while redirecting
  return (
    <AuthGuard>
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-emerald-600"></div>
          <p className="text-muted-foreground">Redirecting to onboarding...</p>
          <p className="text-xs text-muted-foreground mt-2">
            If this takes too long, <button 
              onClick={() => window.location.href = "/creator/onboarding/step-1"}
              className="text-emerald-600 underline hover:text-emerald-700"
            >
              click here
            </button>
          </p>
        </div>
      </div>
    </AuthGuard>
  );
}
