"use client";

import { CheckCircle2, ListChecks, Send, ShieldCheck, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import type { ReplyMode } from "@/types/inboxAssistant";

const MODES: { value: ReplyMode; label: string; about: string; icon: LucideIcon }[] = [
  { value: "draft", label: "Draft replies for me to approve", about: "Every reply waits in Records › Inbox. Approve, edit or send it yourself.", icon: ShieldCheck },
  { value: "auto", label: "Answer on its own", about: "Replies go out as soon as they're written. Anything sensitive or unclear still waits for you.", icon: Send },
  { value: "custom", label: "Choose per category", about: "Send on its own for some categories (say Sales) and draft for the rest.", icon: ListChecks },
];

type Props = { value: ReplyMode; canSend: boolean; onChange: (mode: ReplyMode) => void };

/** The one choice most people make: does the assistant send, or ask first? */
export function ReplyModePicker({ value, canSend, onChange }: Props) {
  return (
    <div className="grid gap-3">
      <div role="radiogroup" aria-label="How it replies" className="grid gap-3 md:grid-cols-3">
        {MODES.map((m) => {
          const active = value === m.value;
          const blocked = !canSend && m.value !== "draft";
          return (
            <button
              key={m.value}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={blocked}
              onClick={() => onChange(m.value)}
              className={cn(
                "relative grid content-start gap-2 rounded-[14px] border bg-surface p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                active ? "border-accent ring-3 ring-accent-soft" : "border-line hover:border-faint",
              )}
            >
              <span className="flex items-center justify-between">
                <span className={cn("grid size-9 place-items-center rounded-xl", active ? "bg-accent text-accent-ink" : "bg-raised text-muted")}>
                  <m.icon className="size-4" aria-hidden />
                </span>
                {active && <CheckCircle2 className="size-5 text-accent" aria-hidden />}
              </span>
              <span className="text-sm font-semibold text-ink">{m.label}</span>
              <span className="text-xs leading-relaxed text-muted">{m.about}</span>
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted">
        {canSend
          ? "Refunds, complaints, legal or account questions, and any reply still holding a [placeholder] are never sent without you, whichever you pick."
          : "This mailbox can't send yet, so replies are drafts. Add its SMTP server below to let it send."}
      </p>
    </div>
  );
}
