"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import { SettingRow, SettingsSection } from "@/components/settings/SettingsSection";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { INBOX_HREF } from "@/data/conversations";
import type { PhoneSettingsState } from "@/hooks/usePhoneSettings";
import { TemplatesModal } from "@/components/whatsapp/TemplatesModal";
import { WhatsappConnect } from "@/components/whatsapp/WhatsappConnect";

/**
 * Texts and WhatsApp on the agent's number: it answers customers with the
 * same knowledge, booking and hand-over as on the phone, and every thread
 * lands in Records › Inbox. Switching one on points the number at Dexisphere
 * through Twilio's API; a refusal comes back in the backend's words.
 */
export function MessagingChannels({ state, agentName, agentId }: { state: PhoneSettingsState; agentName: string; agentId: string }) {
  const [templates, setTemplates] = useState(false);
  const f = state.form;
  const s = state.settings;
  if (!f || !s) return null;

  const bought = Boolean(f.phoneNumberId);
  const number = s.line?.phoneNumber || (bought ? s.numbers.find((n) => n.id === f.phoneNumberId)?.number : s.senders.find((x) => x.id === f.senderId)?.number) || "";
  const conversations = s.line?.conversations ?? 0;
  const smsCost = bought
    ? `Each reply costs ${s.textTokensLocal.toLocaleString()} tokens (${s.textTokensAbroad.toLocaleString()} abroad) plus the usual chat tokens, and counts toward your plan's SMS allowance.`
    : "Replies go through your own Twilio account, cost the usual chat tokens and count toward your plan's SMS allowance.";

  return (
    <SettingsSection
      title="Texts and WhatsApp"
      description={
        <>
          Customers who text or WhatsApp {number || "this number"} get an answer from {agentName} within seconds. It books, saves them as
          customers and hands over to you when they ask for a person. Every conversation is in{" "}
          <Link href={INBOX_HREF} className="text-accent hover:underline">Records › Inbox</Link>
          {conversations ? ` (${conversations} so far)` : ""}.
        </>
      }
    >
      {s.line?.messagingError && <div className="p-4 pb-0"><Alert>{s.line.messagingError}</Alert></div>}
      <SettingRow label="Answer texts" htmlFor="ph-texts" description={`${smsCost} STOP replies are never answered.`}>
        <Switch id="ph-texts" label="Answer texts" checked={f.answerTexts} onChange={(v) => state.set("answerTexts", v)} />
      </SettingRow>
      {bought ? (
        s.line?.phoneNumber && s.line.isActive ? (
          <WhatsappConnect agentId={agentId} number={s.line.phoneNumber} defaultName="" answering={f.answerWhatsapp} onAnswering={(v) => state.set("answerWhatsapp", v)} onLive={state.reload} />
        ) : (
          <SettingRow label="WhatsApp" description="Switch the phone line on and save, then put the number on WhatsApp with Facebook." />
        )
      ) : (
        <>
          <SettingRow
            label="Answer WhatsApp"
            htmlFor="ph-whatsapp"
            description="The number has to be a WhatsApp sender in your Twilio account first (Twilio → Messaging → Senders → WhatsApp senders). After 24 hours without a message from them, WhatsApp only lets you send approved templates."
          >
            <Switch id="ph-whatsapp" label="Answer WhatsApp" checked={f.answerWhatsapp} onChange={(v) => state.set("answerWhatsapp", v)} />
          </SettingRow>
          {s.line?.answerWhatsapp && (
            <SettingRow label="Message templates" description="Approved messages that start a WhatsApp conversation with anyone, like a booking reminder or an offer.">
              <Button variant="secondary" size="sm" iconRight={<FileText className="size-3.5" />} onClick={() => setTemplates(true)}>Templates</Button>
            </SettingRow>
          )}
        </>
      )}
      {templates && <TemplatesModal agentId={agentId} onClose={() => setTemplates(false)} />}
      {f.answerTexts && number.startsWith("+1") && (
        <p className="p-4 text-xs text-muted">
          Texting US and Canadian customers from a US number needs the number registered for business texting (A2P 10DLC) with Twilio first, or carriers block the replies. Each message in the inbox shows whether it arrived.
        </p>
      )}
    </SettingsSection>
  );
}
