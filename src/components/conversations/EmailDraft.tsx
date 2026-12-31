"use client";

import { useState } from "react";
import { Send, Sparkles, X } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { PLACEHOLDER } from "@/data/inbox";
import type { EmailThreadState } from "@/hooks/useEmailThread";
import type { EmailRow } from "@/types/conversations";

type Props = { email: EmailRow; state: EmailThreadState; canSend: boolean };

/**
 * The reply waiting for approval, editable in place: Approve & send, ask for
 * a rewrite in a line, or dismiss. With no draft yet it is an empty reply box,
 * and the assistant can write one on request.
 */
export function EmailDraft({ email, state, canSend }: Props) {
  const [body, setBody] = useState(email.draftBody);
  const [subject, setSubject] = useState(email.draftSubject || (/^re:/i.test(email.subject) ? email.subject : `Re: ${email.subject}`));
  const [asking, setAsking] = useState(false);
  const [instruction, setInstruction] = useState("");
  const holes = body.match(PLACEHOLDER) ?? [];
  const drafted = Boolean(email.draftBody);

  const rewrite = async () => {
    if (await state.redraft(instruction.trim() || "Write a reply")) {
      setAsking(false);
      setInstruction("");
    }
  };

  return (
    <section className="grid gap-3 rounded-2xl border border-accent/40 bg-surface p-4 ring-3 ring-accent-soft">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink">{drafted ? "Reply ready for you" : "Your reply"}</h3>
        {email.needsReview && <span className="rounded-full bg-warn-soft px-2 py-0.5 text-[11px] font-medium text-warn">Needs a person{email.reviewReason ? `: ${email.reviewReason}` : ""}</span>}
      </div>
      <Input aria-label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="h-10" />
      <Textarea rows={8} aria-label="Reply" value={body} onChange={(e) => setBody(e.target.value)} placeholder={`Write to ${email.fromName || email.fromEmail}…`} />
      {holes.length > 0 && (
        <p className="text-xs text-warn">Fill in {holes.join(", ")} before sending — the assistant left it because it doesn&apos;t know.</p>
      )}
      {(state.error || email.error) && <Alert>{state.error || email.error}</Alert>}
      {asking && (
        <div className="flex gap-2">
          <Input autoFocus value={instruction} onChange={(e) => setInstruction(e.target.value)} placeholder="Shorter, offer Friday at 3pm, more formal…" aria-label="How to rewrite it"
            onKeyDown={(e) => e.key === "Enter" && void rewrite()} className="h-10 flex-1" />
          <Button size="sm" variant="secondary" loading={state.busy === "redraft"} onClick={() => void rewrite()}>Rewrite</Button>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" iconRight={<Send className="size-3.5" />} loading={state.busy === "send"} disabled={!canSend || !body.trim() || holes.length > 0}
          onClick={() => void state.send(body.trim(), subject.trim())}>
          {drafted ? "Approve & send" : "Send"}
        </Button>
        {!asking && (
          <Button size="sm" variant="ghost" iconRight={<Sparkles className="size-3.5" />} onClick={() => setAsking(true)}>
            {drafted ? "Rewrite" : "Write it for me"}
          </Button>
        )}
        <Button size="sm" variant="ghost" iconRight={<X className="size-3.5" />} loading={state.busy === "dismiss"} onClick={() => void state.dismiss()} className="ml-auto">
          No reply needed
        </Button>
      </div>
      <p className="text-[11px] text-muted">
        {canSend ? `Sends from ${email.mailbox}, threaded under their email.` : "This mailbox can't send yet. Add its SMTP server in Settings › Inbox assistant."}
      </p>
    </section>
  );
}
