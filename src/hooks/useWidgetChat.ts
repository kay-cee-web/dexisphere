"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WIDGET_POLL_MS } from "@/data/websiteChat";
import { extractApiError } from "@/lib/api/errors";
import { hostOrigin, readSaved, visitorZone, writeSaved, type SavedChat } from "@/lib/websiteChat/visitor";
import { askForPerson, pollWidgetChat, saveWidgetContact, sendWidgetMessage, startWidgetChat } from "@/services/widget";
import type { ChatMessage, ChatStatus } from "@/types/websiteChat";

/**
 * The visitor's conversation: starts on the first message (or the details
 * form), resumes after a reload, and checks every few seconds for a person's
 * reply while the panel is open.
 */
export function useWidgetChat(key: string, pageUrl: string, preview: boolean) {
  const [chat, setChat] = useState<SavedChat | null>(() => (typeof window === "undefined" ? null : readSaved(key)));
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("open");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [askContact, setAskContact] = useState(false);
  const [hasContact, setHasContact] = useState(false);
  const last = useRef("");

  const merge = useCallback((incoming: ChatMessage[]) => {
    if (!incoming.length) return;
    setMessages((list) => {
      const seen = new Set(list.map((m) => m.id));
      return [...list, ...incoming.filter((m) => !seen.has(m.id))];
    });
    last.current = incoming[incoming.length - 1].id;
  }, []);

  const poll = useCallback(async () => {
    if (!chat) return;
    try {
      const out = await pollWidgetChat(key, chat.chatId, chat.token, last.current);
      merge(out.messages);
      setStatus(out.status);
      setHasContact(out.hasContact);
    } catch {
      writeSaved(key, null);
      setChat(null);
      setMessages([]);
      last.current = "";
    }
  }, [chat, key, merge]);

  // Resume a saved chat, then keep listening for a person's reply.
  useEffect(() => {
    if (!chat) return;
    const first = window.setTimeout(() => void poll(), 0);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void poll();
    }, WIDGET_POLL_MS);
    return () => (window.clearTimeout(first), window.clearInterval(timer));
  }, [chat, poll]);

  const start = useCallback(
    async (details: { name?: string; email?: string } = {}) => {
      const out = await startWidgetChat(key, { origin: hostOrigin(), pageUrl, timezone: visitorZone(), preview, ...details });
      const saved = { chatId: out.chatId, token: out.token };
      writeSaved(key, saved);
      setChat(saved);
      merge(out.messages);
      if (details.email) setHasContact(true);
      return saved;
    },
    [key, merge, pageUrl, preview],
  );

  const run = useCallback(async (work: () => Promise<void>, fallback: string) => {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (err) {
      setError(extractApiError(err, fallback));
    } finally {
      setBusy(false);
    }
  }, []);

  const send = (text: string) =>
    run(async () => {
      const current = chat ?? (await start());
      const pending: ChatMessage = { id: `local-${Date.now()}`, role: "visitor", text, at: new Date().toISOString(), status: "", error: "" };
      setMessages((list) => [...list, pending]);
      try {
        const out = await sendWidgetMessage(key, current.chatId, current.token, text);
        setMessages((list) => list.filter((m) => m.id !== pending.id));
        merge(out.messages);
        setStatus(out.status);
        if (out.askContact) setAskContact(true);
      } catch (err) {
        setMessages((list) => list.filter((m) => m.id !== pending.id));
        throw err;
      }
    }, "Your message didn't go through");

  const begin = (details: { name: string; email: string }) => run(async () => void (await start(details)), "Could not start the chat");

  const person = () =>
    run(async () => {
      const current = chat ?? (await start());
      const out = await askForPerson(key, current.chatId, current.token);
      setStatus("waiting");
      setHasContact(out.hasContact);
      if (!out.hasContact) setAskContact(true);
      void poll();
    }, "Could not reach the team");

  const contact = (details: { name: string; email: string }) =>
    run(async () => {
      if (!chat) return;
      await saveWidgetContact(key, chat.chatId, chat.token, details);
      setHasContact(true);
      setAskContact(false);
    }, "Could not save your details");

  return { chat, messages, status, busy, error, askContact, hasContact, send, begin, person, contact, dismissContact: () => setAskContact(false) };
}

export type WidgetChat = ReturnType<typeof useWidgetChat>;
