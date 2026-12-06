"use client";

import { ChevronRight, PenLine } from "lucide-react";

import { describeStep } from "@/lib/resolutions/describe";
import { TEMPLATES, templateTitle, type ResolutionTemplate } from "@/lib/resolutions/templates";

import { CategoryIcon } from "./category-icon";

const itemClass =
  "flex min-h-14 w-full items-center gap-3 rounded-xl border bg-background p-3 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

// Screen 1: pick one of the templates or start from scratch.
export function TemplatePicker({
  onPick,
  onCustom,
  remainingMonths,
}: {
  onPick: (template: ResolutionTemplate) => void;
  onCustom: () => void;
  remainingMonths: number;
}) {
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {TEMPLATES.map((template) => (
          <li key={template.id}>
            <button type="button" className={itemClass} onClick={() => onPick(template)}>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <CategoryIcon category={template.category} className="size-5" />
              </span>
              <span className="flex flex-1 flex-col">
                <span className="font-medium">{templateTitle(template)}</span>
                {template.kind === "savings" && (
                  <span className="text-sm text-muted-foreground">
                    {describeStep({
                      kind: "savings",
                      cadence: "monthly",
                      target_per_period: null,
                      savings_target_chf: template.target,
                    }, remainingMonths)}
                  </span>
                )}
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className={itemClass} onClick={onCustom}>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-dashed">
          <PenLine className="size-5" aria-hidden />
        </span>
        <span className="flex-1 font-medium">Eigenen Vorsatz erstellen</span>
        <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      </button>
    </div>
  );
}
