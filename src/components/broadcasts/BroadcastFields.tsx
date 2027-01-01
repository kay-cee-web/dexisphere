"use client";

import Link from "next/link";
import { SenderPicker } from "@/components/campaigns/SenderPicker";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { TextField } from "@/components/ui/TextField";
import { smsParts } from "@/lib/conversations/reach";
import type { CampaignSender } from "@/types/campaigns";
import type { BroadcastInput, BroadcastLine, BroadcastTemplate } from "@/types/tags";

type Props = {
  form: BroadcastInput;
  set: <K extends keyof BroadcastInput>(k: K, v: BroadcastInput[K]) => void;
  lines: BroadcastLine[];
  templates: BroadcastTemplate[];
  senders: CampaignSender[] | null;
};

const TAGS_HINT = "{first_name} and {name} are filled in for each customer.";

/** The message itself, by channel: a text from a line, an approved WhatsApp template, or an email from a mailbox. */
export function BroadcastFields({ form, set, lines, templates, senders }: Props) {
  const tpl = templates.find((t) => t.id === form.templateId);
  const preview = tpl ? tpl.body.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, v: string) => form.variables[v] || m) : "";

  if (form.channel === "email") {
    return (
      <div className="grid gap-4">
        <SenderPicker id="bc-sender" value={form.sender} senders={senders} onChange={(v) => set("sender", v)} />
        <TextField id="bc-subject" label="Subject" value={form.subject} onChange={(e) => set("subject", e.target.value)} maxLength={200} placeholder="{first_name}, our winter menu is here" />
        <Field id="bc-body" label="Email" hint={`${TAGS_HINT} An unsubscribe link is added at the bottom.`}>
          <Textarea id="bc-body" rows={7} value={form.body} onChange={(e) => set("body", e.target.value)} maxLength={5000} placeholder={"Hi {first_name},\n\nOur winter treatments are here…"} />
        </Field>
      </div>
    );
  }

  const lineSelect = lines.length ? (
    <label className="grid gap-1.5 text-sm font-medium text-ink">
      Sent from
      <Select value={form.lineId} onChange={(e) => set("lineId", e.target.value)}>
        {lines.map((l) => <option key={l.id} value={l.id}>{l.number}</option>)}
      </Select>
    </label>
  ) : (
    <p className="rounded-xl bg-warn-soft px-3 py-2.5 text-sm text-ink">No phone number yet. Give an agent one in its Settings › Phone, then come back.</p>
  );

  if (form.channel === "sms") {
    const parts = smsParts(form.body + "\nReply STOP to opt out.");
    return (
      <div className="grid gap-4">
        {lineSelect}
        <Field id="bc-text" label="Text" hint={`${TAGS_HINT} “Reply STOP to opt out.” is added unless you mention STOP.`}>
          <Textarea id="bc-text" rows={4} value={form.body} onChange={(e) => set("body", e.target.value)} maxLength={1000} placeholder="Hi {first_name}, 20% off every facial this week at Glow Studio. Book: glowstudio.com/book" />
        </Field>
        {form.body && <p className="-mt-2 text-right font-mono text-[11px] text-muted">{parts > 1 ? `${parts} texts each` : "1 text each"}</p>}
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {lineSelect}
      {templates.length ? (
        <label className="grid gap-1.5 text-sm font-medium text-ink">
          Approved template
          <Select value={form.templateId} onChange={(e) => set("templateId", e.target.value)}>
            <option value="">Pick a template</option>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
          <span className="text-xs font-normal text-muted">WhatsApp only lets a business start a conversation with a template Meta approved.</span>
        </label>
      ) : (
        <p className="rounded-xl bg-warn-soft px-3 py-2.5 text-sm text-ink">
          No approved WhatsApp templates yet. Make one in an agent&apos;s <Link href="/agents/all" className="font-medium text-accent hover:underline">Settings › Phone › Templates</Link>; Meta usually approves in minutes.
        </p>
      )}
      {tpl && tpl.variables.map((v) => (
        <TextField key={v} id={`bc-var-${v}`} label={`{{${v}}}`} value={form.variables[v] ?? ""} onChange={(e) => set("variables", { ...form.variables, [v]: e.target.value })} placeholder={v === "1" ? "{first_name}" : "20% off facials"} maxLength={200} />
      ))}
      {tpl && <p className="whitespace-pre-wrap rounded-2xl rounded-tl-md bg-good-soft px-3.5 py-2.5 text-sm text-ink">{preview}</p>}
    </div>
  );
}
