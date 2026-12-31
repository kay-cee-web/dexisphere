"use client";

import { CornerDownRight } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import type { EmailReply } from "@/types/conversations";

const who = (reply: EmailReply, index: number) =>
  reply.sentBy === "auto" ? "The assistant replied" : reply.sentBy === "agent" ? "Your agent replied" : index > 0 ? "You followed up" : "You replied";

/** The replies that went out to one email, oldest first, indented under it. */
export function EmailReplies({ replies }: { replies: EmailReply[] }) {
  if (replies.length === 0) return null;

  return (
    <ol className="ml-6 grid gap-2">
      {replies.map((reply, i) => (
        <li key={reply.id || i} className="grid gap-1.5 rounded-xl bg-accent-soft px-4 py-3">
          <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
            <CornerDownRight className="size-3.5" aria-hidden />
            <span className="font-medium text-ink">{who(reply, i)}</span>
            {reply.sentAt && <span>· {formatDateTime(reply.sentAt)}</span>}
            {i > 0 && reply.subject && <span className="truncate">· {reply.subject}</span>}
          </p>
          <p className="whitespace-pre-line break-words text-sm leading-relaxed text-ink">{reply.body}</p>
        </li>
      ))}
    </ol>
  );
}
