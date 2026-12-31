import { cn } from "@/lib/cn";

/** A loading block. A band of light sweeps across it (`.shimmer` in globals.css); still for reduced motion. */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn("shimmer block rounded-md bg-raised ring-1 ring-inset ring-line/60", className)} />;
}
