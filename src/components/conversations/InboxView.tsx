"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, BarChart3, MessagesSquare, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { InboxSettingsModal } from "@/components/team/InboxSettingsModal";
import { INBOX_REPORTS_HREF } from "@/data/conversations";
import { IconButton } from "@/components/ui/IconButton";
import { inboxRowHref } from "@/data/conversations";
import { useInbox } from "@/hooks/useInbox";
import { cn } from "@/lib/cn";
import { CallPane } from "./CallPane";
import { ChatPane } from "./ChatPane";
import { EmailPane } from "./EmailPane";
import { InboxList } from "./InboxList";

/**
 * Records › Inbox: every customer conversation in one place — website chat,
 * texts, WhatsApp — with the calls beside them, newest first. The open one is
 * in the URL (`?chat=` / `?call=` / `?email=`), so a notification or Briefing
 * link lands on it. Each pane can call, text, WhatsApp or email the person;
 * what that starts opens here. On a phone the list and the conversation take turns.
 */
export function InboxView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const inbox = useInbox();
  const [settings, setSettings] = useState(false);
  const chatId = params.get("chat");
  const callId = params.get("call");
  const emailId = params.get("email");
  const selected = chatId ? `chat-${chatId}` : callId ? `call-${callId}` : emailId ? `email-${emailId}` : null;

  /** Row ids are "<kind>-<id>"; the URL carries `?<kind>=<id>`. */
  const open = (id: string | null) => router.replace(id ? inboxRowHref(id) : pathname, { scroll: false });

  /** A call or thread started from a pane: list it and open it. */
  const reached = (rowId: string) => {
    inbox.reload();
    open(rowId);
  };

  const back = (
    <IconButton label="Back to the inbox" className="lg:hidden" onClick={() => open(null)}>
      <ArrowLeft className="size-4" />
    </IconButton>
  );

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <h2 className="font-sans text-lg font-medium tracking-normal text-ink">Inbox</h2>
          <p className="max-w-[72ch] text-sm text-muted">
            Email, website chats, texts, WhatsApp, Messenger, Instagram, comments on your posts and calls your agents handle, in one place.
            {inbox.counts.waiting ? ` ${inbox.counts.waiting} waiting for you.` : ""} Connect a mailbox in Settings › Mailboxes, texts and WhatsApp in an agent&apos;s Settings › Phone, Messenger and Instagram in Settings › Messenger &amp; Instagram.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={INBOX_REPORTS_HREF} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-sm text-ink hover:bg-raised">
            Reports<BarChart3 className="size-3.5" aria-hidden />
          </Link>
          <Button type="button" variant="secondary" size="sm" iconRight={<Settings2 className="size-3.5" />} onClick={() => setSettings(true)}>Settings</Button>
        </div>
      </div>
      {settings && <InboxSettingsModal onClose={() => setSettings(false)} />}

      <div className="grid h-[max(540px,calc(100dvh-25rem))] overflow-hidden rounded-[14px] border border-line bg-surface lg:grid-cols-[minmax(320px,380px)_1fr]">
        <InboxList inbox={inbox} selected={selected} onOpen={open} className={cn("border-line lg:border-r", selected && "hidden lg:flex")} />
        <section aria-label="Conversation" className={cn("min-h-0 min-w-0 flex-col", selected ? "flex" : "hidden lg:flex")}>
          {chatId ? (
            <ChatPane key={chatId} chatId={chatId} onChanged={inbox.reload} onClosed={() => open(null)} onOpen={reached} back={back} />
          ) : emailId ? (
            <EmailPane key={emailId} emailId={emailId} onChanged={inbox.reload} onOpen={reached} back={back} />
          ) : callId ? (
            <CallPane key={callId} callId={callId} onChanged={inbox.reload} onClosed={() => open(null)} onOpen={reached} back={back} />
          ) : (
            <div className="grid flex-1 place-items-center p-10 text-center">
              <div className="grid justify-items-center gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-raised text-muted ring-1 ring-inset ring-line">
                  <MessagesSquare className="size-6" aria-hidden />
                </span>
                <p className="text-sm font-medium text-ink">Pick a conversation</p>
                <p className="max-w-[40ch] text-sm text-muted">
                  Read what was said, reply as yourself, or hand it back to the agent. Each customer&apos;s full history is one click away.
                </p>
                <Link href="/records/customers" className="text-sm text-accent hover:underline">See all customers</Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
