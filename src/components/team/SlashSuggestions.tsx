"use client";

import { cn } from "@/lib/cn";
import type { SavedReply } from "@/types/team";

type Props = { matches: SavedReply[]; active: number; onPick: (reply: SavedReply) => void };

/** Saved replies matching a "/word" typed at the start of the reply; ↑ ↓ to move, Enter or Tab to use. */
export function SlashSuggestions({ matches, active, onPick }: Props) {
  if (!matches.length) return null;
  return (
    <ul role="listbox" aria-label="Saved replies" className="grid gap-0.5 rounded-xl border border-line bg-surface p-1 shadow-float">
      {matches.map((r, i) => (
        <li key={r.id} role="option" aria-selected={i === active}>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onPick(r)}
            className={cn("flex w-full items-center gap-3 rounded-lg px-2.5 py-1.5 text-left text-xs", i === active ? "bg-accent-soft" : "hover:bg-raised")}
          >
            <span className="font-mono text-muted">/{r.shortcut || "—"}</span>
            <span className="font-medium text-ink">{r.title}</span>
            <span className="min-w-0 flex-1 truncate text-muted">{r.body}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
