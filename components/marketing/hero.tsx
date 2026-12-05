import { WaitlistForm } from "./waitlist-form";

export function Hero() {
  return (
    <section className="px-5 pt-14 pb-16 sm:pt-24 sm:pb-24">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <p className="rounded-full border bg-background px-3 py-1 text-sm font-medium text-muted-foreground">
          Start am 27.12.2026
        </p>
        <h1 className="mt-6 text-4xl font-bold tracking-tight text-balance sm:text-6xl">
          2027 – packen wir&apos;s an
        </h1>
        <p className="mt-5 text-lg text-pretty text-muted-foreground sm:text-xl">
          Nicht noch eine Tracking-App, sondern die App, mit der du deine
          Vorsätze dieses Mal wirklich durchziehst – auch nach dem Januar.
        </p>
        <div id="warteliste" className="mt-8 w-full max-w-md scroll-mt-8">
          <WaitlistForm />
        </div>
      </div>
    </section>
  );
}
