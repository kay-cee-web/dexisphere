"use client";

import { ArrowUpRight, Mail } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import type { EmailRow } from "@/types/conversations";

const WAITING = new Set(["drafted", "needs_review"]);

/** What they wrote after this email: each one opens in the pane, where its own reply waits. */
export function EmailLater({ emails, onOpen }: { emails: EmailRow[]; onOpen?: (rowId: string) => void }) {
  if (emails.length === 0) return null;

  return (
    <section className="grid gap-2">
      <h3 className="text-xs font-medium uppercase tracking-wide text-muted">They wrote again</h3>
      {emails.map((e) => (
        <button key={e.id} type="button" onClick={() => onOpen?.(`email-${e.id}`)}
          className="group flex items-start gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-left hover:border-faint">
          <Mail className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span className="flex items-baseline gap-2">
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{e.subject}</span>
              <span className="shrink-0 font-mono text-[11px] text-muted">{formatDateTime(e.at)}</span>
            </span>
            <span className="truncate text-xs text-muted">{e.preview}</span>
            {WAITING.has(e.status) && <span className="text-xs font-medium text-accent">A reply is waiting for you</span>}
          </span>
          <ArrowUpRight className="size-4 shrink-0 text-faint group-hover:text-ink" aria-hidden />
        </button>
      ))}
    </section>
  );
}
