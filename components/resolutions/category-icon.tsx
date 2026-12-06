import {
  BookOpen,
  Dumbbell,
  HeartPulse,
  PiggyBank,
  Smartphone,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";

import type { Category } from "@/lib/resolutions/types";

const ICONS: Record<Category, LucideIcon> = {
  sport: Dumbbell,
  gesundheit: HeartPulse,
  geld: PiggyBank,
  lernen: BookOpen,
  digital: Smartphone,
  sozial: Users,
  andere: Sparkles,
};

export function CategoryIcon({ category, className }: { category: Category; className?: string }) {
  const Icon = ICONS[category];
  return <Icon aria-hidden className={className} />;
}
