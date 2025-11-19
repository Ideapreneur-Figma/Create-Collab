"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";

import { AuthGuard } from "@/components/auth-guard";
import { StepGuard, useStepProgress } from "@/components/step-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

import Step1BasicInfo from "@/components/creator/onboarding/step1-basic-info";
import { api } from "../../../../../convex/_generated/api";

export default function CreatorOnboardingStep1() {
  const router = useRouter();
  const { user, isLoaded: userLoaded } = useUser();
  const { updateStepProgress } = useStepProgress("creator");
  const [initialData, setInitialData] = useState<any>();
  const [checkingCreator, setCheckingCreator] = useState(true);

  // Check if user already has a creator profile - only when user is loaded
  const existingCreator = useQuery(
    api.creators.getCreatorByClerkId,
    userLoaded && user ? { clerkId: user.id } : "skip"
  );

  // Handle creator check with timeout
  useEffect(() => {
    if (!userLoaded || !user) return;

    // Set a timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      setCheckingCreator(false);
    }, 5000); // 5 second timeout

    // If we get a result (either creator exists or null), stop checking
    if (existingCreator !== undefined) {
      setCheckingCreator(false);
      clearTimeout(timeout);
      
      if (existingCreator) {
        router.push(`/creator/${user.id}`);
      }
    }

    return () => clearTimeout(timeout);
  }, [existingCreator, router, user, userLoaded]);

  // Clear localStorage if user already has a creator (prevents stale data)
  useEffect(() => {
    if (existingCreator && user) {
      localStorage.removeItem(`creatorOnboardingData_${user.id}`);
    }
  }, [existingCreator, user]);

  // Load saved form data from localStorage
  useEffect(() => {
    if (!user || checkingCreator) return;
    
    const savedData = localStorage.getItem(`creatorOnboardingData_${user.id}`);
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);

        // Convert pricing format if needed
        let formattedPricing = parsedData.pricing;
        if (parsedData.pricing && parsedData.pricing.sec15) {
          // Convert from Convex format to form format
          formattedPricing = {
            "15sec": parsedData.pricing.sec15,
            "30sec": parsedData.pricing.sec30,
            "60sec": parsedData.pricing.sec60,
            "1-5min": parsedData.pricing.min1to5,
            "5min+": parsedData.pricing.min5plus,
          };
        }

        setInitialData({
          name: parsedData.name,
          creatorType: parsedData.creatorType,
          niche: parsedData.niche,
          subNiches: parsedData.subNiches,
          pricing: formattedPricing,
        });
      } catch (error) {
        console.error("Error parsing saved form data:", error);
        // Clear corrupted data
        localStorage.removeItem(`creatorOnboardingData_${user.id}`);
      }
    }
  }, [user, checkingCreator]);

  const handleNext = (data: any) => {
    if (!user) return;

    try {
      // Save step 1 data to localStorage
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

      // Mark step 1 as completed
      updateStepProgress(1);

      router.push("/creator/onboarding/step-2");
    } catch (error) {
      console.error("Error saving data:", error);
      // Still proceed to next step even if saving fails
      updateStepProgress(1);
      router.push("/creator/onboarding/step-2");
    }
  };

  const handleFinishLater = () => {
    router.push("/creators");
  };

  // If we've timed out checking for creator, proceed with onboarding
  if (!checkingCreator && existingCreator === undefined) {
    console.warn("Creator check timed out, proceeding with onboarding");
  }

  // Show loading while user is loading or checking for existing creator
  if (!userLoaded || checkingCreator) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-emerald-600 mx-auto mb-2"></div>
          <p className="text-muted-foreground text-sm">
            {!userLoaded ? "Loading user..." : "Checking existing profile..."}
          </p>
        </div>
      </div>
    );
  }

  // If no user after loading, redirect to sign in
  if (!user) {
    router.push("/sign-in");
    return null;
  }

  // Don't render if creator already exists (will redirect)
  if (existingCreator) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-emerald-600 mx-auto mb-2"></div>
          <p className="text-muted-foreground text-sm">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthGuard>
      <StepGuard currentStep={1} totalSteps={3} onboardingType="creator">
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
          <Card className="w-full max-w-2xl">
            <CardHeader className="text-center">
              <CardTitle className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-2xl font-bold text-transparent">
                Creator Onboarding
              </CardTitle>
              <p className="text-muted-foreground">
                Step 1 of 3 - Let&apos;s get you set up
              </p>
              <div className="mt-4">
                <Progress value={0} className="h-3" />
              </div>
            </CardHeader>
            <CardContent>
              <Step1BasicInfo
                initialData={initialData}
                onNext={handleNext}
                onFinishLater={handleFinishLater}
              />
            </CardContent>
          </Card>
        </div>
      </StepGuard>
    </AuthGuard>
  );
}
