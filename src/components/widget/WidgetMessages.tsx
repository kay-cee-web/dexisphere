"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import type { ChatMessage } from "@/types/websiteChat";

type Props = { messages: ChatMessage[]; initial: string; typing: boolean; children?: React.ReactNode };

/** The conversation: the visitor on the right in the owner's colour, the agent and the team on the left. */
export function WidgetMessages({ messages, initial, typing, children }: Props) {
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, typing, children]);

  return (
    <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
      {messages.map((m) => {
        const mine = m.role === "visitor";
        return (
          <div key={m.id} className={cn("flex items-end gap-2", mine && "justify-end")}>
            {!mine && <Avatar initial={initial} />}
            <div className="grid max-w-[80%] gap-1">
              {m.role === "owner" && <span className="text-[11px] font-medium text-muted">From the team</span>}
              <p
                className={cn(
                  "whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                  mine ? "rounded-br-md bg-(--widget) text-on-brand" : "rounded-bl-md bg-raised text-ink",
                )}
              >
                {m.text}
              </p>
            </div>
          </div>
        );
      })}
      {typing && (
        <div className="flex items-end gap-2">
          <Avatar initial={initial} />
          <span className="flex gap-1 rounded-2xl rounded-bl-md bg-raised px-3.5 py-3" aria-label="Typing">
            {[0, 150, 300].map((d) => (
              <span key={d} className="size-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d}ms` }} />
            ))}
          </span>
        </div>
      )}
      {children}
      <div ref={end} />
    </div>
  );
}

function Avatar({ initial }: { initial: string }) {
  return <span className="grid size-7 shrink-0 place-items-center rounded-full bg-(--widget) text-xs font-semibold text-on-brand">{initial}</span>;
}
