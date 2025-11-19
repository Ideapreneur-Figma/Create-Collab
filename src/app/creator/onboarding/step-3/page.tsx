"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";

import { StepGuard, useStepProgress } from "@/components/step-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

import Step3Verification from "@/components/creator/onboarding/step3-verification";
import type { CreatorStep3Data, CompleteCreatorData } from "@/features/creator/schemas";

import { api } from "../../../../../convex/_generated/api";

const parseStoredData = (userId: string) => {
  try {
    const savedData = localStorage.getItem(`creatorOnboardingData_${userId}`);
    return savedData ? JSON.parse(savedData) : {};
  } catch (error) {
    console.error("Error parsing saved form data:", error);
    return {};
  }
};

export default function CreatorOnboardingStep3() {
  const router = useRouter();
  const { user } = useUser();
  const { clearStepProgress } = useStepProgress("creator");
  const [initialData, setInitialData] = useState<Partial<CreatorStep3Data>>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const createCreator = useMutation(api.creators.createCreator);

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
    const parsedData = parseStoredData(user.id);
    setInitialData({
      panCard: parsedData.panCard,
      phoneNumber: parsedData.phoneNumber,
      legalName: parsedData.legalName,
      country: parsedData.country,
      province: parsedData.province,
      district: parsedData.district,
      city: parsedData.city,
      street: parsedData.street,
      zipCode: parsedData.zipCode,
      paymentId: parsedData.paymentId,
      nationalId: parsedData.nationalId,
      panCardDocument: parsedData.panCardDocument,
    });
  }, [user]);

  const handleSubmit = async (data: CreatorStep3Data) => {
    if (!user) {
      console.error("User not authenticated");
      return;
    }

    setIsSubmitting(true);

    try {
      // Get all saved data from localStorage
      const completeData = parseStoredData(user.id);

      // Merge with step 3 data
      const finalData = { ...completeData, ...data };

      // Transform pricing data keys if they exist
      if (finalData.pricing) {
        const transformedPricing: any = {};
        Object.entries(finalData.pricing).forEach(([key, value]) => {
          switch (key) {
            case "15sec":
              transformedPricing.sec15 = value;
              break;
            case "30sec":
              transformedPricing.sec30 = value;
              break;
            case "60sec":
              transformedPricing.sec60 = value;
              break;
            case "1-5min":
              transformedPricing.min1to5 = value;
              break;
            case "5min+":
              transformedPricing.min5plus = value;
              break;
            default:
              transformedPricing[key] = value;
          }
        });
        finalData.pricing = transformedPricing;
      }

      // Validate email exists
      const email = user.emailAddresses?.[0]?.emailAddress;
      if (!email) {
        throw new Error("No email address found");
      }

      // Create creator in database
      const creatorData: any = {
        clerkId: user.id,
        name: finalData.name || "",
        email,
        creatorType: finalData.creatorType || "Content Creator",
        niche: finalData.niche || "",
        subNiches: finalData.subNiches || [],
        pricing: finalData.pricing || {
          sec15: { type: "fixed", amount: 0 },
          sec30: { type: "fixed", amount: 0 },
          sec60: { type: "fixed", amount: 0 },
          min1to5: { type: "fixed", amount: 0 },
          min5plus: { type: "fixed", amount: 0 },
        },
        bio: finalData.bio || "",
        socialPlatforms: finalData.socialPlatforms || {
          instagram: false,
          facebook: false,
          tiktok: false,
          youtube: false,
        },
        panCard: data.panCard,
        phoneNumber: data.phoneNumber,
        legalName: data.legalName,
        location: {
          country: data.country,
          province: data.province,
          district: data.district,
          city: data.city,
          street: data.street,
          zipCode: data.zipCode,
        },
      };

      // Only add optional fields if they have valid values
      if (data.paymentId) creatorData.paymentId = data.paymentId;
      if (finalData.profilePictureFileId) creatorData.profilePictureFileId = finalData.profilePictureFileId;
      if (data.nationalIdFileId) creatorData.nationalIdFileId = data.nationalIdFileId;
      if (data.panCardDocumentFileId) creatorData.panCardDocumentFileId = data.panCardDocumentFileId;

      await createCreator(creatorData);

      // Clear saved data and step progress after successful submission
      localStorage.removeItem(`creatorOnboardingData_${user.id}`);
      clearStepProgress();
      
      // Redirect to creator dashboard
      router.push(`/creator/${user.id}`);
    } catch (error) {
      console.error("Error creating creator:", error);
      // Handle error (show toast, etc.)
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    router.push("/creator/onboarding/step-2");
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
    <StepGuard currentStep={3} totalSteps={3} onboardingType="creator">
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <CardTitle className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-2xl font-bold text-transparent">
              Creator Onboarding
            </CardTitle>
            <p className="text-muted-foreground">
              Step 3 of 3 - Let&apos;s get you set up
            </p>
            <div className="mt-4">
              <Progress value={80} className="h-3" />
            </div>
          </CardHeader>
          <CardContent>
            <Step3Verification
              initialData={initialData}
              onSubmit={handleSubmit}
              onBack={handleBack}
            />
          </CardContent>
        </Card>
      </div>
    </StepGuard>
  );
}
