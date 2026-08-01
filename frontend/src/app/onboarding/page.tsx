"use client";

import { AuthGuard } from "@/components/common/AuthGuard";
import { AuroraBackground } from "@/components/common/AuroraBackground";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export default function OnboardingPage() {
  return (
    <AuthGuard>
      <AuroraBackground>
        <div className="flex min-h-dvh items-center justify-center p-6">
          <OnboardingWizard />
        </div>
      </AuroraBackground>
    </AuthGuard>
  );
}
