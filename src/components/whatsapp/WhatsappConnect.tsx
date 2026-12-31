"use client";

import { useState } from "react";
import Image from "next/image";
import { FileText, Unplug } from "lucide-react";
import { FacebookMark } from "@/components/auth/SocialMarks";
import { SettingRow } from "@/components/settings/SettingsSection";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Input } from "@/components/ui/Input";
import { Pill } from "@/components/ui/Pill";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { Switch } from "@/components/ui/Switch";
import { useWhatsappSignup } from "@/hooks/useWhatsappSignup";
import { SignupSteps } from "./SignupSteps";
import { TemplatesModal } from "./TemplatesModal";

type Props = { agentId: string; number: string; defaultName: string; answering: boolean; onAnswering: (on: boolean) => void; onLive: () => void };

/**
 * WhatsApp on a number bought in Dexisphere: connect it with Facebook (Meta's
 * Embedded Signup, the code shown here), wait while WhatsApp sets it up, then
 * the agent answers WhatsApp on it and templates start new conversations.
 */
export function WhatsappConnect({ agentId, number, defaultName, answering, onAnswering, onLive }: Props) {
  const wa = useWhatsappSignup(agentId, onLive);
  const [name, setName] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [templates, setTemplates] = useState(false);
  const s = wa.state;
  const businessName = name || s?.name || defaultName;

  if (!s) {
    return wa.remote.status === "error" ? <div className="p-4"><Alert>{wa.remote.error}</Alert></div> : <div className="p-4"><Skeleton className="h-24 rounded-xl" /></div>;
  }

  const online = s.status === "online";
  const creating = s.status === "creating" || wa.busy === "finish";
  const pill = online ? <Pill tone="good" dot>On WhatsApp</Pill> : creating ? <Pill tone="accent" dot>Setting up</Pill> : s.status === "offline" ? <Pill tone="bad" dot>On hold</Pill> : <Pill tone="neutral">Not on WhatsApp</Pill>;

  return (
    <>
      <div className="grid gap-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="grid min-w-0 flex-1 gap-0.5">
            <span className="flex items-center gap-2 text-sm font-medium text-ink">
              <span className="grid size-6 place-items-center rounded-md bg-night-ink ring-1 ring-inset ring-line"><Image src="/logos/whatsapp_business.svg" alt="" width={16} height={16} unoptimized /></span>
              WhatsApp on {number}
            </span>
            <span className="text-sm text-muted">
              {online
                ? `Customers see “${s.name || businessName}” on WhatsApp. ${s.answering ? "The agent answers them, and" : "Switch answering on below;"} you can message them from the inbox.`
                : creating
                  ? `WhatsApp is setting up ${number} as “${s.name || businessName}”. It usually takes a few minutes, and we'll tell you when it's live.`
                  : "Put this number on WhatsApp under your own business name. You need a Facebook account; Meta's window walks you through the rest."}
            </span>
          </div>
          <span className="shrink-0">{pill}</span>
        </div>

        {(wa.error || s.error) && <Alert>{wa.error || s.error}</Alert>}

        {!s.ready ? (
          <p className="rounded-xl border border-dashed border-line p-3 text-sm text-muted">WhatsApp sign-up isn&apos;t switched on for this server yet.</p>
        ) : creating ? (
          <p className="flex items-center gap-2 text-sm text-muted"><Spinner className="size-4 text-accent" label="Setting up" /> Checking with WhatsApp…</p>
        ) : !online ? (
          <>
            <SignupSteps number={number} code={s.code} open={wa.open} />
            <div className="flex flex-wrap items-end gap-2">
              <label className="grid min-w-60 flex-1 gap-1.5 text-sm font-medium text-ink">
                Business name on WhatsApp
                <Input value={businessName} maxLength={120} onChange={(e) => setName(e.target.value)} placeholder="Glow Studio" />
              </label>
              <Button onClick={() => wa.connect(businessName)} loading={wa.open} disabled={businessName.trim().length < 2} icon={<FacebookMark className="size-4" />}>
                Connect with Facebook
              </Button>
            </div>
            <p className="text-xs text-muted">Use the name customers know you by: Meta checks it matches your business, and a name it rejects limits the number to 250 new chats a day.</p>
          </>
        ) : null}
      </div>

      {online && (
        <>
          <SettingRow label="Answer WhatsApp" htmlFor="ph-whatsapp" description="The agent replies to WhatsApp messages on this number. After 24 hours without a message from them, only an approved template can start the conversation again.">
            <Switch id="ph-whatsapp" label="Answer WhatsApp" checked={answering} onChange={onAnswering} />
          </SettingRow>
          <SettingRow label="Message templates" description="Approved messages that start a WhatsApp conversation with anyone, like a booking reminder or an offer.">
            <Button variant="secondary" size="sm" iconRight={<FileText className="size-3.5" />} onClick={() => setTemplates(true)}>Templates</Button>
            <Button variant="ghost" size="sm" iconRight={<Unplug className="size-3.5" />} onClick={() => setConfirm(true)}>Disconnect</Button>
          </SettingRow>
        </>
      )}

      {templates && <TemplatesModal agentId={agentId} onClose={() => setTemplates(false)} />}
      {confirm && (
        <ConfirmModal
          title={`Take ${number} off WhatsApp?`}
          description="Customers can't message you on WhatsApp at this number any more, and conversations so far stay in the inbox. You can connect it again later."
          confirmLabel="Disconnect"
          onConfirm={wa.disconnect}
          onClose={() => setConfirm(false)}
        />
      )}
    </>
  );
}
