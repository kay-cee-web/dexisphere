"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { dismissEmail, fetchEmailThread, redraftEmail, sendEmailReply } from "@/services/emails";

type Busy = "" | "send" | "redraft" | "dismiss";

/**
 * One email in the reading pane and what can be done with it: send the reply
 * (as drafted or edited), ask for a rewrite, or dismiss it. Each action toasts
 * the backend's words, re-reads the email and tells the list.
 */
export function useEmailThread(id: string, onChanged: () => void) {
  const thread = useAsync(() => fetchEmailThread(id), [id], "Could not open that email");
  const [busy, setBusy] = useState<Busy>("");
  const [error, setError] = useState("");
  const { reload } = thread;

  const run = useCallback(
    async (kind: Busy, action: () => Promise<string | void>, fallback: string) => {
      setBusy(kind);
      setError("");
      try {
        const message = await action();
        if (message) toast.success(message);
        reload();
        onChanged();
        return true;
      } catch (err) {
        const text = extractApiError(err, fallback);
        setError(text);
        toast.error(text);
        return false;
      } finally {
        setBusy("");
      }
    },
    [onChanged, reload],
  );

  return {
    thread,
    busy,
    error,
    send: (body: string, subject?: string) => run("send", () => sendEmailReply(id, { body, subject }), "Could not send the reply"),
    redraft: (instruction: string) => run("redraft", async () => { await redraftEmail(id, instruction); return "Rewritten."; }, "Could not rewrite the reply"),
    dismiss: () => run("dismiss", async () => { await dismissEmail(id); return "Dismissed."; }, "Could not dismiss it"),
  };
}

export type EmailThreadState = ReturnType<typeof useEmailThread>;
