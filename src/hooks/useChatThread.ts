"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { CHAT_POLL_MS } from "@/data/websiteChat";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { deleteChat, fetchChat, replyToChat, setChatState } from "@/services/websiteChat";

/**
 * One visitor conversation for the owner: read again every few seconds while
 * it's open (the visitor may be typing), with reply, hand back, close and
 * delete. Every change toasts the backend's words and re-reads.
 */
export function useChatThread(chatId: string, onChanged: () => void) {
  const thread = useAsync(() => fetchChat(chatId), [chatId], "Could not open that chat");
  const [sending, setSending] = useState(false);
  const { reload } = thread;

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") reload();
    }, CHAT_POLL_MS);
    return () => window.clearInterval(timer);
  }, [reload]);

  const reply = useCallback(
    async (text: string, privately = false) => {
      setSending(true);
      try {
        toast.success((await replyToChat(chatId, text, privately)).message);
        reload();
        onChanged();
        return true;
      } catch (err) {
        toast.error(extractApiError(err, "Could not send the reply"));
        return false;
      } finally {
        setSending(false);
      }
    },
    [chatId, onChanged, reload],
  );

  const act = useCallback(
    async (action: "resume" | "close") => {
      try {
        toast.success(await setChatState(chatId, action));
        reload();
        onChanged();
      } catch (err) {
        toast.error(extractApiError(err, "Could not change the chat"));
      }
    },
    [chatId, onChanged, reload],
  );

  const remove = useCallback(async () => {
    try {
      toast.success(await deleteChat(chatId));
      onChanged();
      return true;
    } catch (err) {
      toast.error(extractApiError(err, "Could not delete the chat"));
      return false;
    }
  }, [chatId, onChanged]);

  return { thread, sending, reply, act, remove };
}
