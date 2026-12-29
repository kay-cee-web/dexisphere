import { cn } from "@/lib/cn";
import { initialsOf } from "@/lib/format";

/** A workspace's square initial: the accent for the person's own, a neutral tile for the rest. */
export function WorkspaceMark({ name, personal, className }: { name: string; personal?: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-lg text-xs font-semibold",
        personal ? "bg-accent text-accent-ink" : "bg-raised text-ink ring-1 ring-line",
        className,
      )}
    >
      {initialsOf(name).slice(0, 1) || "W"}
    </span>
  );
}
