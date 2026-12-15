import type { Metadata } from "next";
import { Suspense } from "react";

import { CardSkeleton } from "@/components/app/card-skeleton";
import { OnboardingFlow } from "@/components/resolutions/onboarding-flow";
import { PremiumNotice } from "@/components/resolutions/premium-notice";
import { todayZurich } from "@/lib/periods";
import { getLimitState } from "@/lib/resolutions/limits";
import { remainingMonths2027 } from "@/lib/resolutions/savings";

export const metadata: Metadata = {
  title: "Mein 2027 – Jahrespakt",
};

export default function Mein2027Page() {
  return (
    <Suspense fallback={<CardSkeleton count={2} />}>
      <Onboarding />
    </Suspense>
  );
}

// Checks the session and the free limit on the server and computes the
// months left in 2027 and today's date per request (must not be frozen at build time).
async function Onboarding() {
  const limit = await getLimitState();
  if (limit.atLimit) return <PremiumNotice />;
  return <OnboardingFlow remainingMonths={remainingMonths2027()} today={todayZurich()} />;
}
