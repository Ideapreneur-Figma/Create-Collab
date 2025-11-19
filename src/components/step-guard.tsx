"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useUser } from "@clerk/nextjs";

interface StepGuardProps {
  children: React.ReactNode;
  currentStep: number;
  totalSteps: number;
  onboardingType: "brand" | "creator";
  redirectTo?: string;
}

export function StepGuard({
  children,
  currentStep,
  totalSteps,
  onboardingType,
  redirectTo,
}: StepGuardProps) {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [isValidStep, setIsValidStep] = useState<boolean | null>(null);
  const [timeoutReached, setTimeoutReached] = useState(false);

  useEffect(() => {
    // Set timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      setTimeoutReached(true);
      if (!isLoaded || !user) {
        console.warn("StepGuard timeout reached");
        setIsValidStep(true); // Allow access if timeout reached
      }
    }, 5000);

    if (!isLoaded) {
      return () => clearTimeout(timeout);
    }

    if (!user) {
      setIsValidStep(false);
      clearTimeout(timeout);
      return;
    }

    // Get the step progress from localStorage
    const getStepProgress = (): number => {
      if (typeof window !== "undefined") {
        const saved = localStorage.getItem(
          `${onboardingType}OnboardingProgress_${user.id}`
        );
        if (saved) {
          try {
            const progress = JSON.parse(saved);
            return progress.completedStep || 0;
          } catch (error) {
            console.error("Error parsing step progress:", error);
          }
        }
      }
      return 0; // No progress means user can only access step 1
    };

    const completedStep = getStepProgress();
    const maxAllowedStep = Math.min(completedStep + 1, totalSteps);

    // Check if current step is allowed
    if (currentStep <= maxAllowedStep) {
      setIsValidStep(true);
    } else {
      setIsValidStep(false);
      // Redirect to the furthest allowed step
      const redirectStep = Math.max(1, maxAllowedStep);
      const redirectPath =
        redirectTo || `/${onboardingType}/onboarding/step-${redirectStep}`;
      router.push(redirectPath);
    }

    clearTimeout(timeout);
    return () => clearTimeout(timeout);
  }, [user, isLoaded, currentStep, totalSteps, onboardingType, redirectTo, router]);

  // Show loading while checking step validity
  if ((isValidStep === null && !timeoutReached) || (!isLoaded && !timeoutReached)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-emerald-600 mx-auto mb-2"></div>
          <p className="text-muted-foreground text-sm">Checking step access...</p>
        </div>
      </div>
    );
  }

  // If timeout reached, allow access
  if (timeoutReached && isValidStep === null) {
    console.warn("StepGuard timeout - allowing access to step", currentStep);
    return <>{children}</>;
  }

  // Don't render children if step is not valid (will redirect)
  if (!isValidStep) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-4xl">🚫</div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
            Step Not Available
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Please complete the previous steps first.
          </p>
        </div>
      </div>
    );
  }

  // Render children if step is valid
  return <>{children}</>;
}

// Hook to manage step progress
export function useStepProgress(onboardingType: "brand" | "creator") {
  const { user } = useUser();

  const updateStepProgress = (completedStep: number) => {
    if (user && typeof window !== "undefined") {
      try {
        const progressKey = `${onboardingType}OnboardingProgress_${user.id}`;
        const progress = {
          completedStep,
          lastUpdated: Date.now(),
        };
        localStorage.setItem(progressKey, JSON.stringify(progress));
      } catch (error) {
        console.error("Error updating step progress:", error);
      }
    }
  };

  const getStepProgress = (): number => {
    if (user && typeof window !== "undefined") {
      const saved = localStorage.getItem(
        `${onboardingType}OnboardingProgress_${user.id}`
      );
      if (saved) {
        try {
          const progress = JSON.parse(saved);
          return progress.completedStep || 0;
        } catch (error) {
          console.error("Error parsing step progress:", error);
        }
      }
    }
    return 0;
  };

  const clearStepProgress = () => {
    if (user && typeof window !== "undefined") {
      try {
        localStorage.removeItem(`${onboardingType}OnboardingProgress_${user.id}`);
      } catch (error) {
        console.error("Error clearing step progress:", error);
      }
    }
  };

  const canAccessStep = (step: number): boolean => {
    const completedStep = getStepProgress();
    return step <= completedStep + 1;
  };

  return {
    updateStepProgress,
    getStepProgress,
    clearStepProgress,
    canAccessStep,
  };
}
