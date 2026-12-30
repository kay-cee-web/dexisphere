"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { extractApiError } from "@/lib/api/errors";
import { clearCallerId, fetchCallerId, verifyCallerId } from "@/services/phone";

const POLL_MS = 4000;
const GIVE_UP_MS = 3 * 60 * 1000;

/**
 * The user's own number as the agent's caller ID: start the check (Twilio rings
 * the number and the user types `code`), then ask every few seconds until it's
 * verified, failed, or three minutes have passed.
 */
export function useCallerId(agentId: string, start: { number: string; status: string }) {
  const [number, setNumber] = useState(start.number);
  const [status, setStatus] = useState(start.status);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [polling, setPolling] = useState(false);
  const since = useRef(0);

  // While a check is running, ask every few seconds until it settles or times out.
  useEffect(() => {
    if (!polling) return;
    const id = setInterval(async () => {
      if (Date.now() - since.current > GIVE_UP_MS) {
        setPolling(false);
        return;
      }
      try {
        const now = await fetchCallerId(agentId);
        setStatus(now.status);
        if (now.status === "verified" || now.status === "failed") {
          setPolling(false);
          setCode("");
          if (now.status === "verified") toast.success(`${now.number} is verified. The agent's calls show it now.`);
        }
      } catch {
        // A missed check is retried on the next tick.
      }
    }, POLL_MS);
    return () => clearInterval(id);
  }, [polling, agentId]);

  async function verify(raw: string) {
    setBusy(true);
    try {
      const out = await verifyCallerId(agentId, raw);
      if (out.code) {
        setCode(out.code);
        setStatus("pending");
        setNumber(raw);
        since.current = Date.now();
        setPolling(true);
      } else {
        setStatus("verified");
      }
      toast.success(out.message);
    } catch (err) {
      toast.error(extractApiError(err, "Could not start the check"));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setPolling(false);
    try {
      toast.success(await clearCallerId(agentId));
      setNumber("");
      setStatus("");
      setCode("");
    } catch (err) {
      toast.error(extractApiError(err, "Could not remove the number"));
    }
  }

  return { number, status, code, busy, verify, remove };
}
