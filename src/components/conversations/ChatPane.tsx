"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bot, Globe, Mail, Phone, Trash2, UserRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Pill } from "@/components/ui/Pill";
import { TeamTools } from "@/components/team/TeamTools";
import { useTeam } from "@/hooks/useTeam";
import { ChatTranscript } from "@/components/websiteChat/ChatTranscript";
import { CHANNEL_LOOK, customerHref } from "@/data/conversations";
import { STATUS_LOOK } from "@/data/websiteChat";
import { useChatThread } from "@/hooks/useChatThread";
import { isCommentChannel, isMetaChannel, isPageChannel, visitorOf } from "@/lib/websiteChat/normalize";
import { ChannelAvatar } from "./ChannelAvatar";
import { CommentPost } from "./CommentPost";
import { PaneSkeleton } from "./PaneSkeleton";
import { ReachActions } from "./reach/ReachActions";
import { ReachModal } from "./reach/ReachModal";
import { WindowClosed } from "./WindowClosed";
import { ReplyBox } from "./ReplyBox";

type Props = { chatId: string; onChanged: () => void; onClosed: () => void; onOpen?: (rowId: string) => void; back?: React.ReactNode };

/**
 * One conversation in the reading pane, whatever its channel: who it's with,
 * everything said (with delivery on texts and WhatsApp), and the owner's
 * reply. Replying takes the conversation over; the agent stays quiet until
 * handed back.
 */
export function ChatPane({ chatId, onChanged, onClosed, onOpen, back }: Props) {
  const { thread, sending, reply, act, remove } = useChatThread(chatId, onChanged);
  const [confirm, setConfirm] = useState(false);
  const [template, setTemplate] = useState(false);
  const chat = thread.data?.chat;
  const { team } = useTeam();
  const meName = team?.people.find((p) => p.id === team.me)?.name ?? "";

  if (!chat) {
    return thread.status === "error" ? <p className="p-6 text-sm text-bad">{thread.error}</p> : <PaneSkeleton kind="chat" />;
  }

  const look = CHANNEL_LOOK[chat.channel];
  const status = STATUS_LOOK[chat.status];
  const name = visitorOf(chat);
  const meta = isMetaChannel(chat.channel) ? (chat.channel as "messenger" | "instagram") : undefined;
  const comment = isCommentChannel(chat.channel);
  // Through a Facebook Page the contact is Meta's id for them: only a phone they gave can be called or texted.
  const phone = isPageChannel(chat.channel) ? chat.visitorPhone : chat.contact;
  const igName = chat.page?.instagram ? `@${chat.page.instagram}` : "";
  const to = comment && chat.page
    ? ` on ${chat.channel === "instagram_comment" ? igName || "your Instagram" : chat.page.name}`
    : meta && chat.page ? (meta === "instagram" && igName ? ` to ${igName}` : ` to ${chat.page.name}`) : chat.lineNumber ? ` to ${chat.lineNumber}` : "";
  // The server answers no window once it has shut (24 hours on WhatsApp, 7 days for a person on Messenger and Instagram).
  const windowShut = (meta || chat.channel === "whatsapp") && Boolean(thread.data) && !thread.data?.windowUntil;
  const contact = { name: chat.visitorName || "", phone: phone || "", email: chat.visitorEmail || "", leadId: chat.leadId || "" };
  const historyLink = chat.leadId && (
    <Link href={customerHref(chat.leadId)} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-xs text-ink hover:border-faint">
      <UserRound className="size-3.5" aria-hidden />
      Customer history
    </Link>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="grid gap-2.5 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          {back}
          <ChannelAvatar name={name} channel={chat.channel} size="lg" />
          <div className="grid min-w-0 flex-1 gap-0.5">
            <h2 className="truncate text-base font-semibold text-ink">{name}</h2>
            <p className="flex min-w-0 items-center gap-1 text-xs text-muted">
              {look.logo ? <Image src={`/logos/${look.logo}.svg`} alt="" width={13} height={13} className="shrink-0" /> : <look.icon className="size-3.5 shrink-0" aria-hidden />}
              <span className="truncate">{look.label}{to}{chat.agentName && ` · ${chat.agentName}`}</span>
            </p>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <Pill tone={status.tone} dot>{status.label}</Pill>
            <ReachActions contact={contact} onOpened={onOpen} />
            {historyLink}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
          <span className="sm:hidden"><Pill tone={status.tone} dot>{status.label}</Pill></span>
          {phone && <span className="inline-flex items-center gap-1 font-mono"><Phone className="size-3.5" aria-hidden />{phone}</span>}
          {chat.visitorEmail && <span className="inline-flex min-w-0 items-center gap-1"><Mail className="size-3.5 shrink-0" aria-hidden /><span className="truncate">{chat.visitorEmail}</span></span>}
          {chat.site && <span className="inline-flex items-center gap-1"><Globe className="size-3.5" aria-hidden />{chat.site}</span>}
          <span className="flex items-center gap-2 sm:hidden"><ReachActions contact={contact} onOpened={onOpen} />{historyLink}</span>
          <span className="ml-auto"><TeamTools subject={{ type: "chat", id: chat.id }} marks={thread.data?.team} onChanged={onChanged} /></span>
        </div>
      </header>

      {comment && <CommentPost chat={chat} />}

      {chat.handoffReason && chat.status !== "open" && (
        <p className="mx-5 mt-4 rounded-xl bg-warn-soft px-3.5 py-2.5 text-sm text-ink">{chat.handoffReason}</p>
      )}

      <ChatTranscript
        messages={thread.data?.messages ?? []}
        agentName={chat.agentName}
        channel={chat.channel}
        customer={chat.visitorName || undefined}
        meName={meName}
        className="m-5 mb-0 max-h-none min-h-48 flex-1 border-0 bg-transparent p-0"
      />

      <div className="grid gap-3 border-t border-line p-5">
        {windowShut && <WindowClosed name={chat.visitorName || name} meta={meta} onTemplate={meta ? undefined : () => setTemplate(true)} />}
        <ReplyBox chatId={chat.id} customer={{ name: chat.visitorName || "", email: chat.visitorEmail || "" }} channel={chat.channel} name={name} sending={sending} privateSent={chat.privateSent} onSend={reply} />
        <div className="flex flex-wrap items-center gap-1">
          {(chat.status === "waiting" || chat.status === "human") && (
            <Button type="button" variant="ghost" size="sm" iconRight={<Bot className="size-3.5" />} onClick={() => void act("resume")}>
              Let the agent answer
            </Button>
          )}
          {chat.status !== "closed" && <Button type="button" variant="ghost" size="sm" onClick={() => void act("close")}>Close</Button>}
          <Button type="button" variant="ghost" size="sm" iconRight={<Trash2 className="size-3.5" />} onClick={() => setConfirm(true)} className="ml-auto">
            Delete
          </Button>
          <span className="w-full font-mono text-[11px] text-muted sm:w-auto">{chat.tokensUsed.toLocaleString()} tokens</span>
        </div>
      </div>

      {template && <ReachModal contact={contact} initial="whatsapp" onOpened={onOpen} onClose={() => { setTemplate(false); thread.reload(); }} />}
      {confirm && (
        <ConfirmModal
          title="Delete this conversation?"
          description="Everything said in it is removed. A customer saved from it stays in your customers."
          confirmLabel="Delete"
          onConfirm={async () => (await remove()) && (onClosed(), true)}
          onClose={() => setConfirm(false)}
        />
      )}
    </div>
  );
}
