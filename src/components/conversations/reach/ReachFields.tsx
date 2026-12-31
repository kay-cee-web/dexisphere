"use client";

import { Alert } from "@/components/ui/Alert";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { Textarea } from "@/components/ui/Textarea";
import { SenderPicker } from "@/components/campaigns/SenderPicker";
import { findSender } from "@/lib/campaigns/sender";
import { smsParts } from "@/lib/conversations/reach";
import type { ReachState } from "@/hooks/useReach";
import type { CampaignSender } from "@/types/campaigns";
import type { ReachContact } from "@/types/conversations";

type Props = { state: ReachState; contact: ReachContact; senders: CampaignSender[] };

const first = (name: string) => name.split(" ")[0] || "them";

/** The form for the picked way: who it goes to, what it says, and what it goes out from. */
export function ReachFields({ state, contact, senders }: Props) {
  const { kind, draft, set, lines, line, error } = state;
  const name = first(contact.name);
  const agent = line?.agentName || "Your agent";
  const phoneKind = kind !== "email";
  const parts = kind === "sms" ? smsParts(draft.text) : 0;
  const from = kind === "email" ? findSender(senders, draft.sender)?.email : line?.number;

  return (
    <div className="grid gap-4">
      {phoneKind && lines.length > 1 && (
        <Field id="reach-line" label={kind === "call" ? "Who calls" : "Send from"}>
          <Select id="reach-line" value={line?.id ?? ""} onChange={(e) => set({ lineId: e.target.value })}>
            {lines.map((l) => <option key={l.id} value={l.id}>{l.number}{l.agentName ? ` · ${l.agentName}` : ""}</option>)}
          </Select>
        </Field>
      )}
      {kind === "email" && <SenderPicker id="reach-sender" value={draft.sender} senders={senders} onChange={(sender) => set({ sender })} />}

      <TextField
        id="reach-to"
        label="To"
        type={phoneKind ? "tel" : "email"}
        inputMode={phoneKind ? "tel" : "email"}
        autoComplete="off"
        placeholder={phoneKind ? "+15125550142" : "name@company.com"}
        value={draft.to}
        onChange={(e) => set({ to: e.target.value })}
        hint={phoneKind && !contact.phone ? "We don't have their number yet. Type it with the country code." : undefined}
      />

      {kind === "email" && (
        <TextField id="reach-subject" label="Subject" value={draft.subject} maxLength={200} onChange={(e) => set({ subject: e.target.value })} placeholder={`A quick note for ${name}`} />
      )}

      {kind === "call" ? (
        <Field id="reach-purpose" label={`What should ${agent} say or find out?`} hint={`${agent} calls now${from ? ` from ${from}` : ""} and holds the conversation. The summary and transcript come to the inbox when it ends; calls use tokens by the minute.`}>
          <Textarea
            id="reach-purpose"
            rows={4}
            maxLength={2000}
            value={draft.purpose}
            onChange={(e) => set({ purpose: e.target.value })}
            placeholder={`Tell ${name} their refund went out today, and ask if they'd like to rebook for Saturday afternoon.`}
          />
        </Field>
      ) : (
        <Field
          id="reach-text"
          label={kind === "email" ? "Email" : "Message"}
          hint={
            kind === "email"
              ? `Goes out from ${from || "your mailbox"} and is kept in ${name}'s history. Their reply comes to your mailbox.`
              : kind === "whatsapp"
                ? `Sent on WhatsApp from ${from}. If they haven't written in the last 24 hours, WhatsApp may refuse a free message.`
                : `Sent as a text from ${from}. Their reply comes to this inbox, and the agent stays quiet in that conversation until you hand it back.`
          }
          aside={kind === "sms" && draft.text ? <span className="font-mono text-[11px] text-muted">{draft.text.length} chars{parts > 1 ? ` · ${parts} texts` : ""}</span> : undefined}
        >
          <Textarea
            id="reach-text"
            rows={kind === "email" ? 8 : 4}
            maxLength={kind === "email" ? 20000 : 2000}
            value={draft.text}
            onChange={(e) => set({ text: e.target.value })}
            placeholder={kind === "email" ? `Hi ${name},\n\n` : `Hi ${name}, `}
          />
        </Field>
      )}

      {error && <Alert>{error}</Alert>}
    </div>
  );
}
