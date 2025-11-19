"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";

import { AuthGuard } from "@/components/auth-guard";
import Step2SocialLinks from "@/components/creator/onboarding/step2-social-links";
import { StepGuard, useStepProgress } from "@/components/step-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { CreatorStep2Data } from "@/features/creator/schemas";
import { api } from "../../../../../convex/_generated/api";

export default function CreatorOnboardingStep2() {
  const router = useRouter();
  const { user } = useUser();
  const { updateStepProgress } = useStepProgress("creator");
  const [initialData, setInitialData] = useState<Partial<CreatorStep2Data>>();

  // Check if user already has a creator profile
  const existingCreator = useQuery(
    api.creators.getCreatorByClerkId,
    user ? { clerkId: user.id } : "skip"
  );

  // Redirect to dashboard if creator already exists
  useEffect(() => {
    if (existingCreator) {
      router.push(`/creator/${user?.id}`);
    }
  }, [existingCreator, router, user]);

  // Load saved form data from localStorage
  useEffect(() => {
    if (!user) return;
    const savedData = localStorage.getItem(`creatorOnboardingData_${user.id}`);
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        setInitialData({
          bio: parsedData.bio,
          socialPlatforms: parsedData.socialPlatforms,
        });
      } catch (error) {
        console.error("Error parsing saved form data:", error);
      }
    }
  }, [user]);

  const handleNext = (data: CreatorStep2Data) => {
    if (!user) return;

    // Save step 2 data to localStorage
    const savedData = localStorage.getItem(`creatorOnboardingData_${user.id}`);
    let existingData = {};

    if (savedData) {
      try {
        existingData = JSON.parse(savedData);
      } catch (error) {
        console.error("Error parsing existing data:", error);
      }
    }

    const updatedData = { ...existingData, ...data };
    localStorage.setItem(`creatorOnboardingData_${user.id}`, JSON.stringify(updatedData));

    // Mark step 2 as completed
    updateStepProgress(2);

    router.push("/creator/onboarding/step-3");
  };

  const handleBack = () => {
    router.push("/creator/onboarding/step-1");
  };

  // Show loading while checking for existing creator
  if (existingCreator === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  // Don't render if creator already exists (will redirect)
  if (existingCreator) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <AuthGuard>
      <StepGuard currentStep={2} totalSteps={3} onboardingType="creator">
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
          <Card className="w-full max-w-2xl">
            <CardHeader className="text-center">
              <CardTitle className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-2xl font-bold text-transparent">
                Creator Onboarding
              </CardTitle>
              <p className="text-muted-foreground">
                Step 2 of 3 - Let&apos;s get you set up
              </p>
              <div className="mt-4">
                <Progress value={40} className="h-3" />
              </div>
            </CardHeader>
            <CardContent>
              <Step2SocialLinks
                initialData={initialData}
                onNext={handleNext}
                onBack={handleBack}
              />
            </CardContent>
          </Card>
        </div>
      </StepGuard>
    </AuthGuard>
  );
}
