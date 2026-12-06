import type { Metadata } from "next";

import { AppHeader } from "@/components/app/app-header";

export const metadata: Metadata = {
  robots: { index: false },
};

// Logged-in area. proxy.ts redirects visitors without a session to /login;
// each page verifies the user again with requireUser().
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppHeader />
      <main className="flex flex-1 flex-col px-5 py-8">
        <div className="mx-auto w-full max-w-2xl">{children}</div>
      </main>
    </>
  );
}
