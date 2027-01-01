import { X } from "lucide-react";
import { TAG_LOOK } from "@/data/tags";
import { cn } from "@/lib/cn";
import type { Tag } from "@/types/tags";

type Props = { tag: Pick<Tag, "name" | "color">; onRemove?: () => void; className?: string };

/** A tag as a small coloured pill; with `onRemove`, an × takes it off. */
export function TagPill({ tag, onRemove, className }: Props) {
  return (
    <span className={cn("inline-flex h-6 max-w-44 items-center gap-1 whitespace-nowrap rounded-full px-2 text-xs font-medium ring-1 ring-inset", TAG_LOOK[tag.color].pill, className)}>
      <span className={cn("size-1.5 shrink-0 rounded-full", TAG_LOOK[tag.color].dot)} aria-hidden />
      <span className="truncate">{tag.name}</span>
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove ${tag.name}`} className="-mr-0.5 grid size-4 place-items-center rounded-full hover:bg-ink/10">
          <X className="size-3" aria-hidden />
        </button>
      )}
    </span>
  );
}
