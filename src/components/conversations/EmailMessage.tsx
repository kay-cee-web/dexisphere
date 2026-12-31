"use client";

import { formatDateTime } from "@/lib/format";
import type { EmailReply, EmailRow } from "@/types/conversations";
import { EmailHtml } from "./EmailHtml";
import { EmailReplies } from "./EmailReplies";
import { EmailText } from "./EmailText";

/**
 * One email as it arrived, and — when it was answered — every reply that went
 * out (the first answer and any follow-ups), indented under it. An HTML email
 * shows as sent, in a sandboxed frame that runs nothing; a plain one as text
 * with its links shortened.
 */
export function EmailMessage({ email, open = true }: { email: EmailRow; open?: boolean }) {
  const answered = email.status === "sent" || email.status === "auto_sent";
  // A thread from before replies were kept still shows the one that went out.
  const replies: EmailReply[] = email.replies.length > 0 || !answered || !email.draftBody
    ? email.replies
    : [{ id: "sent", subject: email.draftSubject, body: email.draftBody, sentBy: email.sentBy || "user", sentAt: email.sentAt }];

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
      <EmailReplies replies={replies} />
    </article>
  );
}
