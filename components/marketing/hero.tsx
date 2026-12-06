import { WaxSeal } from "@/components/brand/wax-seal";

import { WaitlistForm } from "./waitlist-form";

export function Hero() {
  return (
    <section className="px-5 pt-10 pb-20 sm:pt-20 sm:pb-28">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <p className="label-caps animate-rise text-amber-glow">Silvester 2026 · Start am 27.12.</p>

        <h1 className="animate-rise mt-6 font-title text-[4.25rem] leading-[0.95] text-balance [animation-delay:120ms] sm:text-8xl">
          <span className="text-shimmer pr-2">2027</span>
          <span className="block">packen wir&apos;s an</span>
        </h1>

        <p className="animate-rise mt-7 max-w-lg text-lg text-pretty text-cream/80 [animation-delay:240ms] sm:text-xl">
          Nicht noch eine Tracking-App, sondern die App, mit der du deine Vorsätze dieses Mal
          wirklich durchziehst – auch nach dem Januar.
        </p>

        <div className="animate-rise relative mt-10 w-full max-w-md [animation-delay:360ms]">
          <WaxSeal
            text="2027"
            className="animate-seal absolute -top-9 -right-4 z-10 size-20 [animation-delay:900ms] sm:-right-10 sm:size-24"
          />
          <div id="warteliste" className="glass scroll-mt-8 rounded-3xl p-5 pt-6 sm:p-7">
            <p className="mb-4 text-left font-title text-2xl">Schliess deinen Pakt fürs neue Jahr.</p>
            <WaitlistForm />
          </div>
        </div>
      </div>
    </section>
  );
}
