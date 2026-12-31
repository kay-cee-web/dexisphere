"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { defaultSender } from "@/lib/campaigns/sender";
import { linesFor, missingFor } from "@/lib/conversations/reach";
import { fetchReachOptions, reach } from "@/services/conversations";
import type { SenderValue } from "@/types/campaigns";
import type { ReachContact, ReachKind } from "@/types/conversations";

/** `to` is null until typed in, so it starts on the contact's number or address. */
export type ReachDraft = { to: string | null; lineId: string; purpose: string; text: string; subject: string; sender: SenderValue };

/**
 * Calling, texting, WhatsApping or emailing someone from the inbox: what the
 * workspace can do it with (re-read after a connect), the form — kept across
 * kinds, so switching from Text to WhatsApp keeps the words — and the send.
 * A call or thread it starts is handed to `onOpened` so the inbox opens it.
 */
export function useReach(contact: ReachContact, initial: ReachKind, onOpened?: (rowId: string) => void, onDone?: () => void) {
  const options = useAsync(fetchReachOptions, [], "Could not check what you can call, text or email from");
  const [kind, setKind] = useState<ReachKind>(initial);
  const [draft, setDraft] = useState<ReachDraft>({ to: null, lineId: "", purpose: "", text: "", subject: "", sender: "" });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const data = options.data;
  const missing = data ? missingFor(kind, data) : null;
  const lines = data ? linesFor(kind, data) : [];
  const line = lines.find((l) => l.id === draft.lineId) ?? lines[0];
  const sender = draft.sender || (data ? defaultSender(data.senders) : "");
  const to = draft.to ?? (kind === "email" ? contact.email : contact.phone);

  const set = (patch: Partial<ReachDraft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setError("");
  };

  const ready =
    Boolean(to.trim()) &&
    (kind === "call" ? Boolean(draft.purpose.trim()) : Boolean(draft.text.trim())) &&
    (kind !== "email" || Boolean(draft.subject.trim()));

  async function send() {
    if (!ready || sending) return;
    setSending(true);
    setError("");
    try {
      const out = await reach({ kind, to, name: contact.name, leadId: contact.leadId, lineId: line?.id, purpose: draft.purpose, text: draft.text, subject: draft.subject, sender });
      toast.success(out.message);
      setDraft((d) => ({ ...d, purpose: "", text: "", subject: "" }));
      if (out.callId) onOpened?.(`call-${out.callId}`);
      else if (out.chatId) onOpened?.(`chat-${out.chatId}`);
      onDone?.();
    } catch (err) {
      const message = extractApiError(err, "Could not do that");
      setError(message);
      toast.error(message);
      options.reload(); // a refusal may mean something was switched off since
    } finally {
      setSending(false);
    }
  }

  const choose = (next: ReachKind) => {
    setKind(next);
    setError("");
    // A number typed for a text is still the number for a call; an address isn't.
    if ((next === "email") !== (kind === "email")) setDraft((d) => ({ ...d, to: null }));
  };

  return { options, kind, choose, draft: { ...draft, to, sender }, set, missing, lines, line, ready, send, sending, error };
}

export type ReachState = ReturnType<typeof useReach>;
