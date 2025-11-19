"use client";

import { AuthGuard } from "@/components/auth-guard";
import { BrandExistenceGuard } from "@/components/brand-existence-guard";
import BrandOnboarding from "@/components/brand/brand-onboarding";
import { StepGuard } from "@/components/step-guard";

export default function BrandOnboardingStep2() {
  return (
    <AuthGuard>
      <BrandExistenceGuard>
        <StepGuard currentStep={2} totalSteps={4} onboardingType="brand">
          <BrandOnboarding step={2} />
        </StepGuard>
      </BrandExistenceGuard>
    </AuthGuard>
  );
}
