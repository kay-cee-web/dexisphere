"use client";

import { useCallback } from "react";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { CONNECTORS_BY_KEY } from "@/data/connectors";
import { useOAuthPopup } from "@/hooks/useOAuthPopup";
import type { MailboxProvider } from "@/services/mailboxes";

type Props = { provider: MailboxProvider; onConnected: () => void; onClose: () => void };

/**
 * Outlook connects with a Microsoft sign-in: Microsoft switched off app
 * passwords for mail apps. The same grant is the Outlook connector, so the
 * mailbox and the calendar arrive together.
 */
export function MailboxSignIn({ provider, onConnected, onClose }: Props) {
  const done = useCallback(
    (result: { ok: boolean; message?: string }) => {
      if (!result.ok) {
        if (result.message) toast.error(result.message);
        return;
      }
      toast.success(result.message || `${provider.name} connected.`);
      onConnected();
      onClose();
    },
    [onClose, onConnected, provider.name],
  );
  const { connect, pending } = useOAuthPopup(done);
  const connector = { ...CONNECTORS_BY_KEY.outlook_mail, connect: provider.connect || CONNECTORS_BY_KEY.outlook_mail?.connect };

  return (
    <div className="grid gap-4">
      <div className="flex gap-3 rounded-xl bg-raised/60 p-3.5 text-sm text-ink">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-good" aria-hidden />
        <p>
          {provider.steps.join(" ") || "Sign in with Microsoft and allow Dexisphere to read and send your mail."} You can sign out of it any time
          from Plugins, and Outlook Calendar is connected with it.
        </p>
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button loading={pending !== null} onClick={() => void connect(connector)}>
          Sign in with Microsoft
        </Button>
      </div>
    </div>
  );
}
