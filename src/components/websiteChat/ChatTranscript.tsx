"use client";

import { useEffect, useRef } from "react";
import { AlertCircle, Check, CheckCheck, Lock, MessageSquareQuote } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/format";
import type { ChatChannel, ChatMessage } from "@/types/websiteChat";

const WHO = { agent: "Agent", owner: "You" } as const;

/** Texts and WhatsApp only: Twilio's word on a reply, under the bubble. */
function Delivery({ m }: { m: ChatMessage }) {
  if (m.status === "failed") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-bad">
        <AlertCircle className="size-3" aria-hidden />
        Not delivered{m.error ? `: ${m.error}` : ""}
      </span>
    );
  }
  if (!m.status) return null;
  const Icon = m.status === "sent" ? Check : CheckCheck;
  return (
    <span className={cn("inline-flex items-center gap-1 text-[11px]", m.status === "read" ? "text-accent" : "text-muted")}>
      <Icon className="size-3" aria-hidden />
      {m.status === "sent" ? "Sent" : m.status === "delivered" ? "Delivered" : "Read"}
    </span>
  );
}

/** Comments: where a reply went. */
function Visibility({ v }: { v: "public" | "private" }) {
  const Icon = v === "private" ? Lock : MessageSquareQuote;
  return (
    <span className="ml-1.5 inline-flex items-center gap-1 rounded-full bg-raised px-1.5 py-px align-middle text-[10px] font-medium text-muted ring-1 ring-inset ring-line">
      <Icon className="size-2.5" aria-hidden />
      {v === "private" ? "Private message" : "Under the comment"}
    </span>
  );
}

/** `meName`: the signed-in person, whose own replies read "You"; a teammate's show their name. */
type Props = { messages: ChatMessage[]; agentName: string; channel?: ChatChannel; customer?: string; meName?: string; className?: string };

/** The conversation as the owner reads it: the customer on the left, the agent and the owner on the right. */
export function ChatTranscript({ messages, agentName, channel = "web", customer, meName = "", className }: Props) {
  const list = useRef<HTMLOListElement>(null);
  const them = customer || (channel === "web" ? "Visitor" : "Customer");

  // Open on the latest message, and follow new ones as they arrive.
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages.length]);

  return (
    <ol ref={list} className={cn("grid max-h-[46vh] content-start gap-3 overflow-y-auto rounded-xl border border-line bg-raised/30 p-3", className)}>
      {messages.map((m) => {
        const theirs = m.role === "visitor";
        return (
          <li key={m.id} className={cn("grid max-w-[85%] gap-1", theirs ? "justify-self-start" : "justify-self-end justify-items-end")}>
            <span className={cn("text-[11px] text-muted", !theirs && "text-right")}>
              {theirs ? them : m.role === "agent" ? agentName || WHO.agent : m.by && m.by !== meName ? m.by : WHO.owner}
              {m.at && ` · ${formatDateTime(m.at)}`}
              {m.visibility && !theirs && <Visibility v={m.visibility} />}
            </span>
            <p
              className={cn(
                "whitespace-pre-line break-words rounded-2xl px-3.5 py-2.5 text-sm",
                theirs ? "rounded-tl-md bg-surface text-ink ring-1 ring-inset ring-line" : m.role === "owner" ? "rounded-tr-md bg-accent text-accent-ink" : "rounded-tr-md bg-accent-soft text-ink",
                m.status === "failed" && "opacity-70",
              )}
            >
              {m.text}
            </p>
            {!theirs && channel !== "web" && <Delivery m={m} />}
          </li>
        );
      })}
    </ol>
  );
}
