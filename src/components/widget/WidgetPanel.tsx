"use client";

import { useState } from "react";
import { UserRound, X } from "lucide-react";
import type { WidgetChat } from "@/hooks/useWidgetChat";
import type { WidgetConfig } from "@/types/websiteChat";
import { WidgetComposer } from "./WidgetComposer";
import { WidgetDetailsForm } from "./WidgetDetailsForm";
import { WidgetMessages } from "./WidgetMessages";

type Props = { config: WidgetConfig; chat: WidgetChat; onClose: () => void };

const STATUS_LINE = {
  open: "Replies in seconds",
  waiting: "Someone from the team will reply here",
  human: "You're chatting with the team",
  closed: "Replies in seconds",
} as const;

/** The open widget: header, conversation, and the composer — or the details form first when the owner asks for it. */
export function WidgetPanel({ config, chat, onClose }: Props) {
  const [skipped, setSkipped] = useState(false);
  const greeting = config.greeting ? [{ id: "greeting", role: "agent" as const, text: config.greeting, at: "", status: "" as const, error: "" }] : [];
  const messages = chat.chat ? chat.messages : greeting;
  const needsDetails = !chat.chat && config.askEmail !== "none" && !skipped;
  const required = config.askEmail === "required";

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-ground shadow-2xl" aria-label={`Chat with ${config.title}`}>
      <header className="flex items-center gap-3 bg-(--widget) px-4 py-3.5 text-on-brand">
        <span className="grid size-9 place-items-center rounded-full bg-on-brand/20 text-sm font-semibold">{config.initial}</span>
        <div className="grid min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{config.title}</p>
          <p className="truncate text-xs opacity-85">{STATUS_LINE[chat.status]}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close chat" className="grid size-8 place-items-center rounded-lg hover:bg-on-brand/15">
          <X className="size-4" aria-hidden />
        </button>
      </header>

      <WidgetMessages messages={messages} initial={config.initial} typing={chat.busy && Boolean(chat.chat)}>
        {needsDetails && (
          <WidgetDetailsForm
            title="Before we start"
            note={required ? "Leave your name and email so the team can reach you." : "So the team can get back to you — optional."}
            submitLabel="Start chatting"
            busy={chat.busy}
            onSkip={required ? undefined : () => setSkipped(true)}
            onSubmit={(d) => void chat.begin(d)}
          />
        )}
        {chat.askContact && !chat.hasContact && (
          <WidgetDetailsForm
            title="Where can we reach you?"
            note="In case you leave before the team replies."
            submitLabel="Save"
            busy={chat.busy}
            onSkip={chat.dismissContact}
            onSubmit={(d) => void chat.contact(d)}
          />
        )}
        {chat.error && <p className="text-center text-xs text-bad" role="alert">{chat.error}</p>}
      </WidgetMessages>

      {!needsDetails && (
        <>
          {chat.status === "open" && chat.chat && (
            <button type="button" onClick={() => void chat.person()} disabled={chat.busy} className="mx-auto mb-1 flex items-center gap-1.5 text-xs text-muted hover:text-ink">
              <UserRound className="size-3.5" aria-hidden />
              Talk to a person
            </button>
          )}
          <WidgetComposer busy={chat.busy} onSend={(t) => void chat.send(t)} />
        </>
      )}
      <p className="bg-surface pb-2 text-center text-[10px] text-faint">
        Powered by{" "}
        <a href="https://dexisphere.com" target="_blank" rel="noreferrer" className="hover:text-muted">
          Dexisphere
        </a>
      </p>
    </section>
  );
}
