"use client";

import { CornerDownRight } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import type { EmailRow } from "@/types/conversations";
import { EmailHtml } from "./EmailHtml";
import { EmailText } from "./EmailText";

/**
 * One email as it arrived, and — when it was answered — the reply that went
 * out, indented under it. An HTML email shows as sent, in a sandboxed frame
 * that runs nothing; a plain one as text with its links shortened.
 */
export function EmailMessage({ email, open = true }: { email: EmailRow; open?: boolean }) {
  const replied = (email.status === "sent" || email.status === "auto_sent") && email.draftBody;

  return (
    <article className="grid gap-3">
      <details open={open} className="group rounded-xl border border-line bg-surface">
        <summary className="flex items-baseline gap-3 px-4 py-3">
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{email.subject}</span>
          <span className="shrink-0 font-mono text-[11px] text-muted">{formatDateTime(email.at)}</span>
        </summary>
        <div className="grid gap-2 border-t border-line px-4 py-3">
          <p className="text-xs text-muted">
            From {email.fromName ? `${email.fromName} ` : ""}&lt;{email.fromEmail}&gt;{email.replyTo && email.replyTo !== email.fromEmail ? ` · reply to ${email.replyTo}` : ""}
          </p>
          {email.html ? <EmailHtml html={email.html} title={email.subject} /> : <EmailText text={email.body || email.preview} />}
        </div>
      </details>
      {replied && (
        <div className="ml-6 grid gap-1.5 rounded-xl bg-accent-soft px-4 py-3">
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <CornerDownRight className="size-3.5" aria-hidden />
            {email.sentBy === "auto" ? "The assistant replied" : "You replied"}
            {email.sentAt && ` · ${formatDateTime(email.sentAt)}`}
          </p>
          <p className="whitespace-pre-line break-words text-sm leading-relaxed text-ink">{email.draftBody}</p>
        </div>
      )}
    </article>
  );
}
