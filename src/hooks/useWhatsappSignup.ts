"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { launchEmbeddedSignup, loadFacebookSdk } from "@/lib/whatsapp/embeddedSignup";
import { disconnectWhatsapp, fetchWhatsapp, finishWhatsapp, startWhatsapp } from "@/services/whatsapp";

const CODE_POLL_MS = 2000;
const STATUS_POLL_MS = 8000;

/**
 * Putting a bought number on WhatsApp: the Facebook window opens inside the
 * click (popup blockers allow it, so the SDK is loaded ahead), the number's
 * texts are pointed here at the same time, Meta's code is re-read every 2s
 * while the window is open, and once Meta finishes the backend registers the
 * number and it's re-read until WhatsApp says it's live.
 */
export function useWhatsappSignup(agentId: string, onLive: () => void) {
  const remote = useAsync(() => fetchWhatsapp(agentId), [agentId], "Could not check WhatsApp");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<"" | "finish" | "disconnect">("");
  const [error, setError] = useState("");
  const s = remote.data;
  const { reload } = remote;

  // Load Facebook's SDK before the click, so the window opens on it.
  useEffect(() => {
    if (s?.ready && s.bought && s.appId) void loadFacebookSdk(s.appId, s.graphVersion).catch(() => undefined);
  }, [s?.ready, s?.bought, s?.appId, s?.graphVersion]);

  const waiting = open || s?.status === "creating";
  useEffect(() => {
    if (!waiting) return;
    const timer = window.setInterval(() => document.visibilityState === "visible" && reload(), open ? CODE_POLL_MS : STATUS_POLL_MS);
    return () => window.clearInterval(timer);
  }, [waiting, open, reload]);

  const live = s?.status === "online";
  useEffect(() => {
    if (live) onLive();
    // Only when it turns live, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  const connect = useCallback(
    (name: string) => {
      if (!s?.ready) return;
      setError("");
      setOpen(true);
      // Both at once: the window must open inside the click; the texts only need pointing before Meta sends the code.
      const started = startWhatsapp(agentId, name).catch((err) => {
        setError(extractApiError(err, "Could not get the number ready for WhatsApp's code"));
      });
      void launchEmbeddedSignup({ appId: s.appId, configId: s.configId, solutionId: s.solutionId, version: s.graphVersion })
        .then(async (result) => {
          await started;
          setOpen(false);
          if (!result.ok) {
            if (!result.cancelled) setError(result.message);
            else toast.message(result.message);
            reload();
            return;
          }
          setBusy("finish");
          try {
            const out = await finishWhatsapp(agentId, result.wabaId, name);
            toast.success(out.message);
          } catch (err) {
            setError(extractApiError(err, "Could not put the number on WhatsApp"));
          } finally {
            setBusy("");
            reload();
          }
        })
        .catch((err) => {
          setOpen(false);
          setError(err instanceof Error ? err.message : "Facebook's sign-in couldn't open.");
        });
    },
    [agentId, s, reload],
  );

  const disconnect = useCallback(async () => {
    setBusy("disconnect");
    try {
      const out = await disconnectWhatsapp(agentId);
      toast.success(out.message);
      onLive();
      reload();
      return true;
    } catch (err) {
      toast.error(extractApiError(err, "Could not take the number off WhatsApp"));
      return false;
    } finally {
      setBusy("");
    }
  }, [agentId, onLive, reload]);

  return { remote, state: s, open, busy, error, connect, disconnect };
}

export type WhatsappSignup = ReturnType<typeof useWhatsappSignup>;
