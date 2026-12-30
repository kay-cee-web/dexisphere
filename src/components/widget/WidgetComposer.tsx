"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { SendHorizontal } from "lucide-react";

/** One line that grows to a few, Enter to send, Shift+Enter for a new line. */
export function WidgetComposer({ busy, onSend }: { busy: boolean; onSend: (text: string) => void }) {
  const [text, setText] = useState("");

  const send = (event?: FormEvent) => {
    event?.preventDefault();
    const value = text.trim();
    if (!value || busy) return;
    setText("");
    onSend(value);
  };

  const onKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) send(event);
  };

  return (
    <form onSubmit={send} className="flex items-end gap-2 border-t border-line bg-surface p-3">
      <textarea
        rows={1}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKey}
        placeholder="Type your message…"
        aria-label="Message"
        maxLength={2000}
        className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border border-line bg-ground px-3 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-(--widget)"
      />
      <button
        type="submit"
        disabled={!text.trim() || busy}
        aria-label="Send"
        className="grid size-10 shrink-0 place-items-center rounded-xl bg-(--widget) text-on-brand disabled:opacity-40"
      >
        <SendHorizontal className="size-4" aria-hidden />
      </button>
    </form>
  );
}
