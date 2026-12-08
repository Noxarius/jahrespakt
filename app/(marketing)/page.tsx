import { Suspense } from "react";

import { Benefits } from "@/components/marketing/benefits";
import { Hero } from "@/components/marketing/hero";
import { RouteDemo } from "@/components/marketing/route-demo";
import { TotalAltitude } from "@/components/marketing/total-altitude";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Suspense fallback={null}>
        <TotalAltitude className="-mt-8 px-5 pb-16 text-lg sm:-mt-12" />
      </Suspense>
      <RouteDemo />
      <Benefits />
    </>
  );
}
