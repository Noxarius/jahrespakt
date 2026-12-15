import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { TrailSign } from "@/components/brand/trail-sign";
import { buttonVariants } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="px-5 pt-10 pb-20 sm:pt-20 sm:pb-28">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <p className="label-caps animate-rise text-summit">Jetzt einsteigen · Ziel: Gipfel 2027</p>

        <h1 className="animate-rise mt-6 font-title text-[4.25rem] leading-[0.95] text-balance [animation-delay:120ms] sm:text-8xl">
          <span className="relative inline-block">
            <span className="text-alpenglow pr-2">2027</span>
            <span className="label-caps absolute top-2 -right-3 translate-x-full text-[0.6rem] leading-tight text-ink/70 sm:top-4 sm:text-xs">
              2&apos;027 m
              <br />
              ü. M.
            </span>
          </span>
          <span className="block">packen wir&apos;s an</span>
        </h1>

        <p className="animate-rise mt-7 max-w-lg text-lg text-pretty text-ink/80 [animation-delay:240ms] sm:text-xl">
          Nicht noch eine Tracking-App, sondern die App, mit der du deine Vorsätze dieses Mal
          wirklich durchziehst – auch nach dem Januar.
        </p>

        <div className="animate-rise relative mt-16 w-full max-w-md [animation-delay:360ms]">
          <TrailSign
            title="Gipfel 2027"
            detail="365 Tage · 52 Etappen"
            className="animate-sign absolute -top-14 -right-2 z-10 [animation-delay:900ms] sm:-right-12"
          />
          <div className="panel flex flex-col gap-4 rounded-3xl p-5 pt-6 text-left sm:p-7">
            <p className="font-title text-2xl">Schliess deinen Pakt – der Weg beginnt hier.</p>
            <p className="text-ink/80">
              Gratis und ohne Passwort. Du entscheidest pro Vorsatz, ob du ab heute oder ab dem
              01.01.2027 startest.
            </p>
            <Link
              href="/login"
              className={buttonVariants({
                className: "h-12 text-base font-semibold shadow-[0_8px_20px_-8px_rgb(185_58_30/0.6)]",
              })}
            >
              Jetzt starten
              <ArrowRight aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
