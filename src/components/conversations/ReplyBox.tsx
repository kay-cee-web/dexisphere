"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Lock, MessageSquareQuote, SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Textarea } from "@/components/ui/Textarea";
import { smsParts } from "@/lib/conversations/reach";
import { isCommentChannel } from "@/lib/websiteChat/normalize";
import type { ChatChannel } from "@/types/websiteChat";

const HINT: Record<ChatChannel, string> = {
  web: "They see it in the chat on your site.",
  sms: "Sent as a text from the agent's number.",
  whatsapp: "Sent on WhatsApp from the agent's number. More than 24 hours after their last message, WhatsApp won't deliver a free reply.",
  messenger: "Sent from your Facebook Page. Messenger takes a person's reply up to 7 days after their last message.",
  instagram: "Sent from your Instagram account. Instagram takes a person's reply up to 7 days after their last message.",
  facebook_comment: "Posted under their comment by your Page, for everyone to read.",
  instagram_comment: "Posted under their comment by your Instagram account, for everyone to read.",
};

const PRIVATE_HINT = "Goes to their inbox as one message about this comment — Meta allows one, within 7 days of it. When they write back it carries on in Messenger or Instagram.";

type Props = {
  channel: ChatChannel;
  name: string;
  sending: boolean;
  /** Comments: its one private message has already gone. */
  privateSent?: boolean;
  onSend: (text: string, privately?: boolean) => Promise<boolean>;
};

/** The owner's reply. Enter sends, Shift+Enter starts a new line; a text shows how many messages it splits into; a comment picks public or private. */
export function ReplyBox({ channel, name, sending, privateSent = false, onSend }: Props) {
  const [text, setText] = useState("");
  const [where, setWhere] = useState<"public" | "private">("public");
  const comment = isCommentChannel(channel);
  const privately = comment && where === "private" && !privateSent;
  const parts = channel === "sms" ? smsParts(text) : 1;

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    if (text.trim() && !sending && (await onSend(text.trim(), privately))) setText("");
  };

  const onKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit();
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-2">
      {comment && (
        <SegmentedControl
          label="Where your reply goes"
          value={privately ? "private" : "public"}
          onChange={(v) => setWhere(privateSent ? "public" : v)}
          options={[
            { value: "public", label: "Under the comment", icon: <MessageSquareQuote className="size-3.5" /> },
            { value: "private", label: privateSent ? "Private message sent" : "Private message", icon: <Lock className="size-3.5" /> },
          ]}
          className="w-fit"
        />
      )}
      <div className="flex items-end gap-2 rounded-2xl border border-line bg-surface p-2 focus-within:border-accent focus-within:ring-3 focus-within:ring-accent-soft">
        <Textarea
          rows={2}
          placeholder={comment ? (privately ? `Message ${name} privately…` : `Reply under ${name}'s comment…`) : `Reply to ${name}…`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKey}
          aria-label="Your reply"
          maxLength={2000}
          className="min-h-0 flex-1 resize-none border-0 bg-transparent px-2 py-1.5 shadow-none ring-0 focus:ring-0"
        />
        <Button type="submit" size="sm" loading={sending} disabled={!text.trim()} iconRight={<SendHorizontal className="size-3.5" />}>
          {comment ? (privately ? "Send" : "Reply") : "Send"}
        </Button>
      </div>
      <p className="flex flex-wrap justify-between gap-2 px-1 text-[11px] text-muted">
        <span>{privately ? PRIVATE_HINT : HINT[channel]} The agent stays quiet in this conversation until you hand it back.</span>
        {channel === "sms" && text && <span className="font-mono">{text.length} chars{parts > 1 ? ` · ${parts} texts` : ""}</span>}
      </p>
    </form>
  );
}
