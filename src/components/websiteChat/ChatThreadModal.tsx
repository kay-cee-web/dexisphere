"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Bot, Globe, Mail, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Modal } from "@/components/ui/Modal";
import { Pill } from "@/components/ui/Pill";
import { Skeleton } from "@/components/ui/Skeleton";
import { Textarea } from "@/components/ui/Textarea";
import { STATUS_LOOK } from "@/data/websiteChat";
import { useChatThread } from "@/hooks/useChatThread";
import { visitorOf } from "@/lib/websiteChat/normalize";
import { ChatTranscript } from "./ChatTranscript";

type Props = { chatId: string; onChanged: () => void; onClose: () => void };

/** One conversation: what was said, and the owner's reply box. Replying pauses the agent in this chat until handed back. */
export function ChatThreadModal({ chatId, onChanged, onClose }: Props) {
  const { thread, sending, reply, act, remove } = useChatThread(chatId, onChanged);
  const [text, setText] = useState("");
  const [confirm, setConfirm] = useState(false);
  const chat = thread.data?.chat;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (text.trim() && (await reply(text.trim()))) setText("");
  };

  return (
    <Modal open onClose={onClose} size="lg" title={chat ? visitorOf(chat) : "Website chat"} description={chat?.agentName ? `With ${chat.agentName}` : undefined}>
      {!chat ? (
        thread.status === "error" ? <p className="text-sm text-bad">{thread.error}</p> : <Skeleton className="h-72" />
      ) : (
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
            <Pill tone={STATUS_LOOK[chat.status].tone} dot>{STATUS_LOOK[chat.status].label}</Pill>
            {chat.visitorEmail && <span className="inline-flex items-center gap-1"><Mail className="size-3.5" aria-hidden />{chat.visitorEmail}</span>}
            {chat.site && <span className="inline-flex items-center gap-1"><Globe className="size-3.5" aria-hidden />{chat.site}</span>}
            {chat.leadId && <Link href="/records/customers" className="text-accent hover:underline">Saved as a customer</Link>}
            <span className="font-mono">{chat.tokensUsed.toLocaleString()} tokens</span>
          </div>
          {chat.status === "waiting" && chat.handoffReason && (
            <p className="rounded-xl bg-warn-soft px-3 py-2 text-sm text-ink">{chat.handoffReason}</p>
          )}
          <ChatTranscript messages={thread.data?.messages ?? []} agentName={chat.agentName} />
          <form onSubmit={submit} className="grid gap-2">
            <Textarea rows={3} placeholder={`Reply to ${visitorOf(chat)}…`} value={text} onChange={(e) => setText(e.target.value)} aria-label="Your reply" maxLength={2000} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1">
                {(chat.status === "waiting" || chat.status === "human") && (
                  <Button type="button" variant="ghost" size="sm" iconRight={<Bot className="size-3.5" />} onClick={() => void act("resume")}>
                    Let the agent answer
                  </Button>
                )}
                {chat.status !== "closed" && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => void act("close")}>Close chat</Button>
                )}
                <Button type="button" variant="ghost" size="sm" iconRight={<Trash2 className="size-3.5" />} onClick={() => setConfirm(true)}>Delete</Button>
              </div>
              <Button type="submit" size="sm" loading={sending} disabled={!text.trim()}>Send reply</Button>
            </div>
          </form>
        </div>
      )}
      {confirm && (
        <ConfirmModal
          title="Delete this chat?"
          description="The conversation is removed. A customer saved from it stays in your customers."
          confirmLabel="Delete"
          onConfirm={async () => (await remove()) && (onClose(), true)}
          onClose={() => setConfirm(false)}
        />
      )}
    </Modal>
  );
}
