"use client";

import { useState } from "react";

import { OnboardingWizard } from "./onboarding-wizard";

// Remounts the wizard for "Noch einen Vorsatz" so all state starts fresh.
export function OnboardingFlow({ remainingMonths, today }: { remainingMonths: number; today: string }) {
  const [round, setRound] = useState(0);
  return (
    <OnboardingWizard
      key={round}
      remainingMonths={remainingMonths}
      today={today}
      onRestart={() => setRound((r) => r + 1)}
    />
  );
}
