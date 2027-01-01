"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { Settings2, UserRound } from "lucide-react";
import { Pill } from "@/components/ui/Pill";
import { TeamTools } from "@/components/team/TeamTools";
import { customerHref } from "@/data/conversations";
import { inboxSetupHref } from "@/data/inbox";
import { useEmailThread } from "@/hooks/useEmailThread";
import { ChannelAvatar } from "./ChannelAvatar";
import { EmailDraft } from "./EmailDraft";
import { EmailFollowUp } from "./EmailFollowUp";
import { EmailLater } from "./EmailLater";
import { EmailMessage } from "./EmailMessage";
import { PaneSkeleton } from "./PaneSkeleton";
import { ReachActions } from "./reach/ReachActions";

const MODE_WORDS = { draft: "Drafts for your approval", auto: "Answers on its own", custom: "Per category" } as const;
const STATUS = {
  drafted: { label: "Waiting for your approval", tone: "accent" },
  needs_review: { label: "Needs you", tone: "warn" },
  sent: { label: "You replied", tone: "good" },
  auto_sent: { label: "Answered by the assistant", tone: "good" },
  sorted: { label: "No reply needed", tone: "neutral" },
  dismissed: { label: "Dismissed", tone: "neutral" },
  failed: { label: "Couldn't be sorted", tone: "bad" },
} as const;

type Props = { emailId: string; onChanged: () => void; onOpen?: (rowId: string) => void; back?: ReactNode };

/**
 * One email in the reading pane: who, the earlier emails from them, this one
 * with every reply sent, the reply waiting for approval (or a follow-up once
 * answered), and what they wrote after.
 */
export function EmailPane({ emailId, onChanged, onOpen, back }: Props) {
  const state = useEmailThread(emailId, onChanged);
  const data = state.thread.data;
  const scroller = useRef<HTMLDivElement>(null);
  const current = useRef<HTMLDivElement>(null);
  const loaded = Boolean(data);

  // Open on this email (and its reply), with the earlier ones above to scroll back to.
  useEffect(() => {
    const box = scroller.current;
    const el = current.current;
    if (box && el) box.scrollTop = Math.max(0, el.offsetTop - 12);
  }, [emailId, loaded]);

  if (!data) {
    return state.thread.status === "error" ? <p className="p-6 text-sm text-bad">{state.thread.error}</p> : <PaneSkeleton kind="email" />;
  }

  const { email, earlier, later, mailbox, contact, team } = data;
  const name = email.fromName || email.fromEmail;
  const status = STATUS[email.status];
  const answered = email.status === "sent" || email.status === "auto_sent";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="grid gap-2.5 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          {back}
          <ChannelAvatar name={name} channel="email" size="lg" />
          <div className="grid min-w-0 flex-1 gap-0.5">
            <h2 className="truncate text-base font-semibold text-ink">{name}</h2>
            <p className="truncate text-xs text-muted">{email.fromEmail} → {email.mailbox}</p>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <Pill tone={status.tone} dot>{status.label}</Pill>
            <ReachActions contact={contact} onOpened={onOpen} />
            {email.leadId && (
              <Link href={customerHref(email.leadId)} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-xs text-ink hover:border-faint">
                <UserRound className="size-3.5" aria-hidden />
                Customer history
              </Link>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="flex items-center gap-2 sm:hidden"><Pill tone={status.tone} dot>{status.label}</Pill><ReachActions contact={contact} onOpened={onOpen} /></span>
          {email.categoryLabel && <Pill tone="neutral">{email.categoryLabel}</Pill>}
          {email.priority === "high" && <Pill tone="bad">Urgent</Pill>}
          {email.summary && <span className="min-w-0 flex-1 truncate">{email.summary}</span>}
          <span className="ml-auto"><TeamTools subject={{ type: "email", id: email.id }} marks={team} onChanged={onChanged} /></span>
          {mailbox && (
            <Link href={inboxSetupHref(mailbox.id)} className="inline-flex items-center gap-1 hover:text-ink">
              <Settings2 className="size-3.5" aria-hidden />
              {MODE_WORDS[mailbox.replyMode]}
            </Link>
          )}
        </div>
      </header>

      <div ref={scroller} className="relative grid min-h-0 flex-1 content-start gap-4 overflow-y-auto p-5">
        {earlier.map((e) => <EmailMessage key={e.id} email={e} open={false} />)}
        <div ref={current}><EmailMessage email={email} /></div>
        {!answered && email.status !== "dismissed" && (
          <EmailDraft key={`${email.id}-${email.draftBody.length}-${email.draftBody.slice(0, 24)}`} email={email} state={state} canSend={mailbox?.canSend ?? false} />
        )}
        {answered && <EmailFollowUp key={`${email.id}-${email.replies.length}`} email={email} state={state} canSend={mailbox?.canSend ?? false} />}
        <EmailLater emails={later} onOpen={onOpen} />
      </div>
    </div>
  );
}
