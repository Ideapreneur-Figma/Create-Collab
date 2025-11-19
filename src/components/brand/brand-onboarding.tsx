"use client";

import { useRouter } from "next/navigation";
import React, { useEffect } from "react";

import { useUser } from "@clerk/nextjs";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "convex/react";
import { FormProvider, useForm } from "react-hook-form";

import { useStepProgress } from "@/components/step-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";

import {
  type CompleteBrandData,
  completeBrandSchema,
} from "@/features/brand/schemas";

import { api } from "../../../convex/_generated/api";
import BrandStep1BasicInfo from "./onboarding/brand-step1-basic-info";
import BrandStep2SocialMedia from "./onboarding/brand-step2-social-media";
import BrandStep3Documents from "./onboarding/brand-step3-documents";
import BrandStep4AdminUsers from "./onboarding/brand-step4-admin-users";

export default function BrandOnboarding({ step }: { step?: number }) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = React.useState(step ?? 1);
  const [isClient, setIsClient] = React.useState(false);
  const { updateStepProgress, clearStepProgress } = useStepProgress("brand");

  const methods = useForm<CompleteBrandData>({
    resolver: zodResolver(completeBrandSchema),
    defaultValues: {
      companyName: "",
      industry: "",
      email: "",
      phone: "",
      website: "",
      description: "",
      founded: "",
      employees: "",
      revenue: "",
      socialMedia: {
        facebook: { connected: false as boolean, accountName: "" },
        instagram: { connected: false as boolean, accountName: "" },
        twitter: { connected: false as boolean, accountName: "" },
        linkedin: { connected: false as boolean, accountName: "" },
      },
      location: {
        address: "",
        city: "",
        country: "",
        province: "",
      },
      documents: {
        panNumber: "",
        vatNumber: "",
        companyRegistration: "",
        registrationNumber: "",
      },
      adminUsers: [],
    },
    mode: "onTouched",
  });
  const { setValue, getValues, watch, reset } = methods;

  // Load saved form data from localStorage after component mounts
  React.useEffect(() => {
    setIsClient(true);

    // Check if this is a fresh start (step 1 without any query params indicating continuation)
    const urlParams = new URLSearchParams(window.location.search);
    const isReset = urlParams.get("reset") === "true";
    const isStep1 = !step || step === 1;

    if (isReset || (isStep1 && !urlParams.get("continue"))) {
      // Clear any existing data for fresh start
      localStorage.removeItem("brandOnboardingData");
      return;
    }

    const saved = localStorage.getItem("brandOnboardingData");
    if (saved) {
      try {
        const savedData = JSON.parse(saved);
        reset(savedData);
      } catch (error) {
        console.error("Error parsing saved form data:", error);
        // Clear corrupted data
        localStorage.removeItem("brandOnboardingData");
      }
    }
  }, [reset, step]);

  // Watch form changes and save to localStorage (only on client)
  const formData = watch();
  React.useEffect(() => {
    if (isClient) {
      localStorage.setItem("brandOnboardingData", JSON.stringify(formData));
    }
  }, [formData, isClient]);

  const getProgressValue = () => {
    switch (currentStep) {
      case 1:
        return 0;
      case 2:
        return 25;
      case 3:
        return 50;
      case 4:
        return 75;
      default:
        return 0;
    }
  };

  const handleNext = async () => {
    if (typeof step === "number") {
      // Mark current step as completed before moving to next
      updateStepProgress(step);

      // In step-based routing, navigate to the next step route
      const nextStep = step + 1;
      let nextPath = "";
      switch (nextStep) {
        case 2:
          nextPath = "/brand/onboarding/step-2";
          break;
        case 3:
          nextPath = "/brand/onboarding/step-3";
          break;
        case 4:
          nextPath = "/brand/onboarding/step-4";
          break;
        default:
          nextPath = "/dashboard"; // Always go to /dashboard after completion
          clearStepProgress(); // Clear the step progress after completion
          break;
      }
      router.push(nextPath);
    } else {
      if (currentStep < 4) {
        // Mark current step as completed before moving to next
        updateStepProgress(currentStep);
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handleBack = () => {
    if (typeof step === "number") {
      // In step-based routing, navigate to the previous step route
      const prevStep = step - 1;
      let prevPath = "";
      switch (prevStep) {
        case 1:
          prevPath = "/brand/onboarding/step-1";
          break;
        case 2:
          prevPath = "/brand/onboarding/step-2";
          break;
        case 3:
          prevPath = "/brand/onboarding/step-3";
          break;
        default:
          prevPath = "/dashboard";
          break;
      }
      router.push(prevPath);
    } else {
      if (currentStep > 1) {
        setCurrentStep(currentStep - 1);
      }
    }
  };

  const handleFinishLater = () => {
    router.push("/dashboard");
  };

  const { user } = useUser();
  const createBrand = useMutation(api.brands.createBrand);
  const convexUser = useQuery(
    api.users.getUserByClerkId,
    user ? { clerkId: user.id } : "skip"
  );

  // Check if user already has a brand
  const existingBrand = useQuery(
    api.brands.getBrandByClerkId,
    user ? { clerkId: user.id } : "skip"
  );

  // Clear localStorage if user already has a brand (prevents stale data)
  useEffect(() => {
    if (existingBrand && isClient) {
      localStorage.removeItem("brandOnboardingData");
    }
  }, [existingBrand, isClient]);

  // Auto-populate admin users when user data is available
  useEffect(() => {
    if (user && convexUser && getValues("adminUsers").length === 0) {
      setValue("adminUsers", [
        {
          userId: user.id,
          name:
            user.fullName ||
            `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
            "",
          email: user.primaryEmailAddress?.emailAddress || "",
          role: "",
          phone: "",
          isPrimary: true,
        },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, convexUser]);

  const onSubmit = React.useCallback(
    async (data: CompleteBrandData) => {
      if (!user || !convexUser) return;
      try {
        // Clear saved form data and step progress before submission
        if (isClient) {
          localStorage.removeItem("brandOnboardingData");
          clearStepProgress();
        }

        const brandId = await createBrand({
          clerkId: user.id,
          companyName: data.companyName,
          industry: data.industry,
          email: data.email,
          phone: data.phone,
          website: data.website || undefined,
          description: data.description || undefined,
          founded: data.founded || undefined,
          employees: data.employees || undefined,
          revenue: data.revenue || undefined,
          socialMedia: data.socialMedia,
          location: data.location,
          documents: data.documents,
          adminUsers: data.adminUsers,
        });

        // Navigate to dashboard after successful brand creation
        router.push(`/dashboard`);
        return Promise.resolve();
      } catch (error) {
        console.error("Error creating brand:", error);
        // If submission fails, we might want to keep the data for retry
      }
    },
    [user, convexUser, createBrand, router, isClient, clearStepProgress]
  );

  // Use step prop if provided, otherwise use local state
  const stepToShow = typeof step === "number" ? step : currentStep;
  return (
    <FormProvider {...methods}>
      <Form {...methods}>
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
          <Card className="w-full max-w-2xl">
            <CardHeader className="text-center">
              <CardTitle className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-2xl font-bold text-transparent">
                Brand Onboarding
              </CardTitle>
              <p className="text-muted-foreground">
                Step {stepToShow} of 4 - Set up your brand profile
              </p>
              <div className="mt-4">
                <Progress value={getProgressValue()} className="h-3" />
              </div>
            </CardHeader>
            <CardContent>
              {stepToShow === 1 && (
                <BrandStep1BasicInfo
                  onNext={handleNext}
                  onFinishLater={handleFinishLater}
                />
              )}
              {stepToShow === 2 && (
                <BrandStep2SocialMedia
                  onNext={handleNext}
                  onBack={handleBack}
                />
              )}
              {stepToShow === 3 && (
                <BrandStep3Documents onNext={handleNext} onBack={handleBack} />
              )}
              {stepToShow === 4 && (
                <BrandStep4AdminUsers
                  onSubmit={methods.handleSubmit(onSubmit)}
                  onBack={handleBack}
                />
              )}
            </CardContent>
          </Card>
        </div>
      </Form>
    </FormProvider>
  );
}
