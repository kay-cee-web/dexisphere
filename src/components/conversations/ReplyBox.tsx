"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { smsParts } from "@/lib/conversations/reach";
import type { ChatChannel } from "@/types/websiteChat";

const HINT: Record<ChatChannel, string> = {
  web: "They see it in the chat on your site.",
  sms: "Sent as a text from the agent's number.",
  whatsapp: "Sent on WhatsApp from the agent's number. More than 24 hours after their last message, WhatsApp won't deliver a free reply.",
  messenger: "Sent from your Facebook Page. Messenger takes a person's reply up to 7 days after their last message.",
  instagram: "Sent from your Instagram account. Instagram takes a person's reply up to 7 days after their last message.",
};

type Props = { channel: ChatChannel; name: string; sending: boolean; onSend: (text: string) => Promise<boolean> };

/** The owner's reply. Enter sends, Shift+Enter starts a new line; a text shows how many messages it splits into. */
export function ReplyBox({ channel, name, sending, onSend }: Props) {
  const [text, setText] = useState("");
  const parts = channel === "sms" ? smsParts(text) : 1;

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    if (text.trim() && !sending && (await onSend(text.trim()))) setText("");
  };

  const onKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit();
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-2">
      <div className="flex items-end gap-2 rounded-2xl border border-line bg-surface p-2 focus-within:border-accent focus-within:ring-3 focus-within:ring-accent-soft">
        <Textarea
          rows={2}
          placeholder={`Reply to ${name}…`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKey}
          aria-label="Your reply"
          maxLength={2000}
          className="min-h-0 flex-1 resize-none border-0 bg-transparent px-2 py-1.5 shadow-none ring-0 focus:ring-0"
        />
        <Button type="submit" size="sm" loading={sending} disabled={!text.trim()} iconRight={<SendHorizontal className="size-3.5" />}>
          Send
        </Button>
      </div>
      <p className="flex flex-wrap justify-between gap-2 px-1 text-[11px] text-muted">
        <span>{HINT[channel]} The agent stays quiet in this conversation until you hand it back.</span>
        {channel === "sms" && text && <span className="font-mono">{text.length} chars{parts > 1 ? ` · ${parts} texts` : ""}</span>}
      </p>
    </form>
  );
}
