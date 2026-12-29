import type { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { usageLine, usageRatio } from "@/lib/workspaces/limits";
import type { UsageLimit } from "@/types/workspace";

type Props = { title: string; Icon: LucideIcon; limit: UsageLimit | undefined; loading: boolean; selected: boolean; onPick?: () => void };

/** One limit: what's used of what this workspace has, with a bar. A button when it can be picked to move. */
export function LimitTile({ title, Icon, limit, loading, selected, onPick }: Props) {
  const ratio = usageRatio(limit);

  return (
    <button
      type="button"
      disabled={!onPick}
      aria-pressed={onPick ? selected : undefined}
      onClick={onPick}
      className={cn(
        "grid min-w-0 gap-2 rounded-xl border bg-surface p-3 text-left transition-colors disabled:cursor-default",
        selected ? "border-accent ring-4 ring-accent/10" : "border-line enabled:hover:border-ink/20",
      )}
    >
      <span className="flex items-center gap-2">
        <Icon className={cn("size-4 shrink-0", selected ? "text-accent" : "text-muted")} aria-hidden />
        <span className="truncate text-sm font-medium text-ink">{title}</span>
      </span>
      {loading && !limit ? <Skeleton className="h-3 w-20" /> : <span className="truncate font-mono text-xs text-muted">{usageLine(limit)}</span>}
      <span className="block h-1 overflow-hidden rounded-full bg-raised" aria-hidden>
        <span className={cn("block h-full rounded-full", ratio >= 0.9 ? "bg-bad" : "bg-accent")} style={{ width: `${Math.round(ratio * 100)}%` }} />
      </span>
    </button>
  );
}
