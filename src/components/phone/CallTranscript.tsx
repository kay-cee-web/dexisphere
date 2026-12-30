"use client";

import { cn } from "@/lib/cn";
import { minutesOf } from "@/lib/phone/normalize";
import type { CallTurn } from "@/types/phone";

/** What was said: the other person on the left, the agent on the right, with the minute it was said. */
export function CallTranscript({ turns, agentName }: { turns: CallTurn[]; agentName: string }) {
  return (
    <ol className="grid max-h-[46vh] gap-3 overflow-y-auto rounded-xl border border-line bg-raised/30 p-3">
      {turns.map((t, i) => {
        const theirs = t.role === "caller";
        return (
          <li key={`${i}:${t.at}`} className={cn("grid max-w-[85%] gap-1", theirs ? "justify-self-start" : "justify-self-end")}>
            <span className={cn("text-[11px] text-muted", !theirs && "text-right")}>
              {theirs ? "Caller" : agentName || "Agent"}
              {t.at !== null && <span className="font-mono"> · {minutesOf(t.at)}</span>}
            </span>
            <p className={cn("rounded-2xl px-3.5 py-2.5 text-sm", theirs ? "rounded-tl-md bg-surface text-ink ring-1 ring-inset ring-line" : "rounded-tr-md bg-accent-soft text-ink")}>
              {t.text}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
