import type { Metadata } from "next";
import { Suspense } from "react";

import { AppHeader } from "@/components/app/app-header";
import { BottomNav, BottomNavLinks } from "@/components/app/app-nav";
import { InstallHint } from "@/components/pwa/install-hint";
import { StampCelebration } from "@/components/stamps/stamp-celebration";

export const metadata: Metadata = {
  robots: { index: false },
};

// Logged-in area. proxy.ts redirects visitors without a session to /login;
// each page verifies the user again with requireUser().
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppHeader />
      <main className="flex flex-1 flex-col px-5 pt-8 pb-32 sm:pb-12">
        <div className="mx-auto w-full max-w-2xl">
          <InstallHint />
          {children}
        </div>
      </main>
      <StampCelebration />
      <Suspense fallback={<BottomNavLinks pathname={null} />}>
        <BottomNav />
      </Suspense>
    </>
  );
}
