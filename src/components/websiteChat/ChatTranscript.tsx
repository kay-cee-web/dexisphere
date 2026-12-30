"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/format";
import type { ChatMessage } from "@/types/websiteChat";

const WHO = { visitor: "Visitor", agent: "Agent", owner: "You" } as const;

/** The conversation as the owner reads it: the visitor on the left, the agent and the owner on the right. */
export function ChatTranscript({ messages, agentName }: { messages: ChatMessage[]; agentName: string }) {
  const list = useRef<HTMLOListElement>(null);

  // Open on the latest message, and follow new ones as they arrive.
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages.length]);

  return (
    <ol ref={list} className="grid max-h-[46vh] gap-3 overflow-y-auto rounded-xl border border-line bg-raised/30 p-3">
      {messages.map((m) => {
        const theirs = m.role === "visitor";
        return (
          <li key={m.id} className={cn("grid max-w-[85%] gap-1", theirs ? "justify-self-start" : "justify-self-end")}>
            <span className={cn("text-[11px] text-muted", !theirs && "text-right")}>
              {m.role === "agent" ? agentName || WHO.agent : WHO[m.role]}
              {m.at && ` · ${formatDateTime(m.at)}`}
            </span>
            <p
              className={cn(
                "whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm",
                theirs ? "rounded-tl-md bg-surface text-ink ring-1 ring-inset ring-line" : m.role === "owner" ? "rounded-tr-md bg-accent text-accent-ink" : "rounded-tr-md bg-accent-soft text-ink",
              )}
            >
              {m.text}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
