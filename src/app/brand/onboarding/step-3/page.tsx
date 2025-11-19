"use client";

import { AuthGuard } from "@/components/auth-guard";
import { BrandExistenceGuard } from "@/components/brand-existence-guard";
import BrandOnboarding from "@/components/brand/brand-onboarding";
import { StepGuard } from "@/components/step-guard";

export default function BrandOnboardingStep3() {
  return (
    <AuthGuard>
      <BrandExistenceGuard>
        <StepGuard currentStep={3} totalSteps={4} onboardingType="brand">
          <BrandOnboarding step={3} />
        </StepGuard>
      </BrandExistenceGuard>
    </AuthGuard>
  );
}
