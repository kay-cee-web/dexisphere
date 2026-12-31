"use client";

import { Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import type { TemplateSuggestion } from "@/types/industry";

type Props = { label: string; ideas: TemplateSuggestion[]; picked: string; onPick: (idea: TemplateSuggestion) => void };

/** Templates written for this kind of business, already within WhatsApp's rules: one tap fills the form. */
export function TemplateSuggestions({ label, ideas, picked, onPick }: Props) {
  return (
    <div className="grid gap-2 rounded-xl bg-accent-soft/60 p-3">
      <p className="flex items-center gap-1.5 text-xs font-medium text-ink"><Sparkles className="size-3.5 text-accent" aria-hidden />Start from one made for {label.toLowerCase()}</p>
      <div className="flex flex-wrap gap-1.5">
        {ideas.map((idea) => (
          <button key={idea.name} type="button" onClick={() => onPick(idea)} title={idea.body}
            className={cn("rounded-full border px-3 py-1 text-xs transition-colors",
              picked === idea.name ? "border-accent bg-surface text-ink" : "border-line bg-surface/70 text-muted hover:border-faint hover:text-ink")}>
            {idea.name.replace(/_/g, " ")}
          </button>
        ))}
      </div>
    </div>
  );
}
