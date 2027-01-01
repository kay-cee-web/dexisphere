import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Airy 1 → 2 (sm) → 3 (xl) column grid for tiles that carry their own cover art. */
export function TileGrid({ className, children, portraits }: { className?: string; children: ReactNode; portraits?: boolean }) {
  // Portrait cards (Workbench) carry their own frame, so they sit closer and fit four across on wide screens.
  const layout = portraits ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4" : "grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3";
  return <div className={cn(layout, className)}>{children}</div>;
}
