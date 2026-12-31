"use client";

import { useState } from "react";
import { MessageSquarePlus, Send, Sparkles } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { PLACEHOLDER } from "@/data/inbox";
import type { EmailThreadState } from "@/hooks/useEmailThread";
import type { EmailRow } from "@/types/conversations";

type Props = { email: EmailRow; state: EmailThreadState; canSend: boolean };

const IDEAS = ["Check in, they haven't answered", "Send the price list", "Offer a call this week"];

/**
 * Another reply to an email that was already answered: written here or
 * drafted by the assistant from the whole conversation, then sent in the
 * same thread. Closed, it's one line under the replies.
 */
export function EmailFollowUp({ email, state, canSend }: Props) {
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState(/^re:/i.test(email.subject) ? email.subject : `Re: ${email.subject}`);
  const [body, setBody] = useState("");
  const [instruction, setInstruction] = useState("");
  const holes = body.match(PLACEHOLDER) ?? [];
  const who = email.fromName.split(" ")[0] || email.fromEmail;

  const draft = async (ask: string) => {
    setOpen(true);
    const result = await state.draftFollowUp(ask.trim());
    if (result) {
      setBody(result.body);
      if (result.subject) setSubject(result.subject);
    }
  };

  if (!open) {
    return (
      <div className="ml-6 flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-line px-4 py-3">
        <p className="min-w-0 flex-1 text-sm text-muted">Need to add something, or they went quiet?</p>
        <Button size="sm" variant="secondary" iconRight={<MessageSquarePlus className="size-3.5" />} onClick={() => setOpen(true)}>Write a follow-up</Button>
        <Button size="sm" variant="ghost" iconRight={<Sparkles className="size-3.5" />} loading={state.busy === "follow-up"} onClick={() => void draft("")}>Draft it for me</Button>
      </div>
    );
  }

  return (
    <section className="ml-6 grid gap-3 rounded-2xl border border-accent/40 bg-surface p-4 ring-3 ring-accent-soft">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink">Follow up with {who}</h3>
        <span className="text-[11px] text-muted">Goes in the same thread as your last reply</span>
      </div>
      <div className="flex gap-2">
        <Input value={instruction} onChange={(e) => setInstruction(e.target.value)} aria-label="What the follow-up should say"
          placeholder="Tell the assistant what to say — or leave it empty for a polite check-in"
          onKeyDown={(e) => e.key === "Enter" && void draft(instruction)} className="h-10 flex-1" />
        <Button size="sm" variant="secondary" iconRight={<Sparkles className="size-3.5" />} loading={state.busy === "follow-up"} onClick={() => void draft(instruction)}>
          {body ? "Redraft" : "Draft it"}
        </Button>
      </div>
      {!body && (
        <div className="flex flex-wrap gap-1.5">
          {IDEAS.map((idea) => (
            <button key={idea} type="button" onClick={() => { setInstruction(idea); void draft(idea); }} disabled={state.busy !== ""}
              className="rounded-full border border-line px-2.5 py-1 text-xs text-muted hover:border-faint hover:text-ink disabled:opacity-50">
              {idea}
            </button>
          ))}
        </div>
      )}
      <Input aria-label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="h-10" />
      <Textarea rows={7} aria-label="Follow-up" value={body} onChange={(e) => setBody(e.target.value)} placeholder={`Write to ${who}…`} />
      {holes.length > 0 && <p className="text-xs text-warn">Fill in {holes.join(", ")} before sending — the assistant left it because it doesn&apos;t know.</p>}
      {state.error && <Alert>{state.error}</Alert>}
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" iconRight={<Send className="size-3.5" />} loading={state.busy === "send"} disabled={!canSend || !body.trim() || holes.length > 0}
          onClick={() => void state.send(body.trim(), subject.trim())}>
          Send follow-up
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)} className="ml-auto">Cancel</Button>
      </div>
      {!canSend && <p className="text-[11px] text-muted">This mailbox can&apos;t send yet. Add its SMTP server in Settings › Inbox assistant.</p>}
    </section>
  );
}
