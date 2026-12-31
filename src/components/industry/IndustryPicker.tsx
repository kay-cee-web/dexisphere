"use client";

import { Check } from "lucide-react";
import { INDUSTRY_ICONS } from "@/data/industries";
import { cn } from "@/lib/cn";
import type { Industry } from "@/types/industry";

type Props = { industries: Industry[]; value: string; onPick: (key: string) => void };

/** Every business type as a tile: its mark, name and who it covers. One pick moves on. */
export function IndustryPicker({ industries, value, onPick }: Props) {
  return (
    <div role="radiogroup" aria-label="Your kind of business" className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
      {industries.map((i) => {
        const Icon = INDUSTRY_ICONS[i.key] ?? INDUSTRY_ICONS.other;
        const on = value === i.key;
        return (
          <button key={i.key} type="button" role="radio" aria-checked={on} onClick={() => onPick(i.key)}
            className={cn(
              "group relative flex items-start gap-3 rounded-xl border bg-surface p-3.5 text-left transition-colors",
              on ? "border-accent ring-3 ring-accent-soft" : "border-line hover:border-faint hover:bg-raised/60",
            )}>
            <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg transition-colors [&_svg]:size-5",
              on ? "bg-accent text-accent-ink" : "bg-raised text-ink group-hover:bg-accent-soft group-hover:text-accent")}>
              <Icon aria-hidden />
            </span>
            <span className="grid min-w-0 gap-0.5 pr-5">
              <span className="text-sm font-medium text-ink">{i.label}</span>
              <span className="text-xs leading-snug text-muted">{i.blurb}</span>
            </span>
            {on && <Check className="absolute right-3 top-3 size-4 text-accent" aria-hidden />}
          </button>
        );
      })}
    </div>
  );
}
