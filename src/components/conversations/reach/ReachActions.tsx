"use client";

import { useState } from "react";
import { REACH_KINDS } from "@/data/conversations";
import { cn } from "@/lib/cn";
import type { ReachContact, ReachKind } from "@/types/conversations";
import { ReachModal } from "./ReachModal";

type Props = {
  contact: ReachContact;
  /** Opens a call or thread the reach started (`call-12`, `chat-40`) in the inbox. */
  onOpened?: (rowId: string) => void;
  /** Leave out a way that makes no sense here (the email pane already replies by email). */
  omit?: ReachKind[];
  /** bar: a joined row (labels from 2xl), for a pane header. grid: labelled buttons, two a row, for a side card. */
  layout?: "bar" | "grid";
  className?: string;
};

/**
 * Call, text, WhatsApp or email this person, from wherever they're open. Each
 * button opens the same dialog on its own tab; a missing phone line or
 * mailbox is offered there, with the button to set it up.
 */
export function ReachActions({ contact, onOpened, omit = [], layout = "bar", className }: Props) {
  const [open, setOpen] = useState<ReachKind | null>(null);
  const kinds = REACH_KINDS.filter((k) => !omit.includes(k.value));

  return (
    <>
      <div
        role="group"
        aria-label={`Contact ${contact.name || "them"}`}
        className={cn(layout === "grid" ? "grid grid-cols-2 gap-2" : "inline-flex items-center rounded-[10px] border border-line bg-surface p-0.5", className)}
      >
        {kinds.map((k) => (
          <button
            key={k.value}
            type="button"
            title={`${k.label} ${contact.name || "them"}`}
            onClick={() => setOpen(k.value)}
            className={
              layout === "grid"
                ? "inline-flex h-10 items-center justify-center gap-2 rounded-[10px] border border-line bg-surface text-sm font-medium text-ink transition-colors hover:border-faint hover:bg-raised"
                : "inline-flex h-7 items-center gap-1.5 rounded-[8px] px-2 text-xs font-medium text-muted transition-colors hover:bg-raised hover:text-ink 2xl:px-2.5"
            }
          >
            <k.icon className={layout === "grid" ? "size-4 text-accent" : "size-3.5"} aria-hidden />
            <span className={layout === "grid" ? undefined : "sr-only 2xl:not-sr-only"}>{k.label}</span>
          </button>
        ))}
      </div>
      {open && <ReachModal contact={contact} initial={open} onOpened={onOpened} onClose={() => setOpen(null)} />}
    </>
  );
}
