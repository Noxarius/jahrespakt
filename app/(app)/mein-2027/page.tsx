import type { Metadata } from "next";
import { Suspense } from "react";

import { OnboardingFlow } from "@/components/resolutions/onboarding-flow";
import { requireUser } from "@/lib/auth";
import { remainingMonths2027 } from "@/lib/resolutions/savings";

export const metadata: Metadata = {
  title: "Mein 2027 – Jahrespakt",
};

export default function Mein2027Page() {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Einen Moment …</p>}>
      <Onboarding />
    </Suspense>
  );
}

// Checks the session on the server and computes the months left in 2027
// per request (the monthly savings amount must not be frozen at build time).
async function Onboarding() {
  await requireUser();
  return <OnboardingFlow remainingMonths={remainingMonths2027()} />;
}
