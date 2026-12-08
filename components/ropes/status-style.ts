import type { SharedStatus } from "@/lib/ropes/types";

export const STATUS_STYLE: Record<SharedStatus, string> = {
  geschafft: "bg-summit/15 text-summit",
  unterwegs: "bg-ink/10 text-ink",
  pause: "bg-sky/30 text-ink",
  rast: "bg-pine/15 text-pine",
};
