"use client";

import { MessageCircle, Send } from "lucide-react";
import { cn } from "@/lib/cn";
import type { MetaComments } from "@/types/metaPages";

type Props = { value: MetaComments["mode"]; disabled?: boolean; onChange: (mode: MetaComments["mode"]) => void };

const MODES: { value: MetaComments["mode"]; title: string; body: string; Icon: typeof Send; sample: [string, string] }[] = [
  {
    value: "dm",
    title: "Reply privately",
    body: "The answer goes to their Messenger or Instagram inbox, with a short line under the comment. Best for prices and bookings.",
    Icon: Send,
    sample: ["How much is a facial?", "Hi Jenna! Just sent you a message 📩"],
  },
  {
    value: "reply",
    title: "Reply under the comment",
    body: "The agent answers in public, for everyone to read. Nothing personal is ever asked or shared there.",
    Icon: MessageCircle,
    sample: ["Open on Sundays?", "Yes! 10am to 4pm every Sunday 😊"],
  },
];

/** How the agent answers a comment, as two cards with a tiny example thread each. */
export function CommentModeCards({ value, disabled, onChange }: Props) {
  return (
    <div role="radiogroup" aria-label="How the agent answers comments" className="grid gap-3 sm:grid-cols-2">
      {MODES.map(({ value: mode, title, body, Icon, sample }) => {
        const on = value === mode;
        return (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={disabled}
            onClick={() => onChange(mode)}
            className={cn(
              "grid gap-3 rounded-xl border p-4 text-left transition disabled:opacity-60",
              on ? "border-accent bg-accent-soft/50 ring-1 ring-accent" : "border-line bg-surface hover:border-muted/40",
            )}
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-ink">
              <span className={cn("grid size-7 place-items-center rounded-lg", on ? "bg-accent text-on-brand" : "bg-ground text-muted")}>
                <Icon className="size-3.5" aria-hidden />
              </span>
              {title}
              <span className={cn("ml-auto size-4 rounded-full border-2", on ? "border-accent bg-accent shadow-[inset_0_0_0_2px_var(--surface)]" : "border-faint")} aria-hidden />
            </span>
            <span className="text-xs leading-relaxed text-muted">{body}</span>
            <span className="grid gap-1.5 rounded-lg bg-ground p-2.5 text-xs" aria-hidden>
              <span className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-surface px-3 py-1.5 text-ink shadow-sm">{sample[0]}</span>
              <span className="ml-3 w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-accent px-3 py-1.5 text-on-brand">{sample[1]}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
