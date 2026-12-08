import { Heart } from "lucide-react";

// Your own "why", shown back to you when it helps: on a pause and in the detail.
export function WhyQuote({ why }: { why: string }) {
  return (
    <figure className="flex items-start gap-2 rounded-2xl border-l-4 border-summit/60 bg-summit/[0.06] px-3 py-2">
      <Heart className="mt-1 size-4 shrink-0 text-summit" aria-hidden />
      <blockquote className="text-sm text-ink">
        <span className="label-caps mr-1 text-summit">Dein Warum</span>
        Ich will das, weil {why}
      </blockquote>
    </figure>
  );
}
