"use client";

import { SettingRow, SettingsSection } from "@/components/settings/SettingsSection";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { Textarea } from "@/components/ui/Textarea";
import { VOICE_LABELS } from "@/data/phone";
import type { PhoneSettingsState } from "@/hooks/usePhoneSettings";
import { NumberPicker } from "./NumberPicker";

const LENGTHS = [3, 5, 10, 15, 20, 30];

/** The number, how the agent sounds, and what it may do on a call. Every field edits the draft; the Save bar sends it. */
export function PhoneFields({ state, agentName, agentId }: { state: PhoneSettingsState; agentName: string; agentId: string }) {
  const f = state.form;
  const s = state.settings;
  if (!f || !s) return null;

  return (
    <>
      <SettingsSection title="Number" description="Buy one here, or use a number on your own Twilio account.">
        <NumberPicker state={state} agentId={agentId} />
        <SettingRow label="Answer incoming calls" htmlFor="ph-answer" description={`Off: ${agentName} only makes the calls you ask for.`}>
          <Switch id="ph-answer" label="Answer incoming calls" checked={f.answerCalls} onChange={(v) => state.set("answerCalls", v)} />
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="How it sounds">
        <div className="grid gap-2 p-4">
          <label htmlFor="ph-greeting" className="text-sm font-medium text-ink">Greeting</label>
          <Textarea id="ph-greeting" rows={2} maxLength={400} value={f.greeting} onChange={(e) => state.set("greeting", e.target.value)} />
          <p className="text-sm text-muted">The first thing callers hear. Say the business name and that it&apos;s a virtual assistant.</p>
        </div>
        <SettingRow label="Voice" htmlFor="ph-voice">
          <Select id="ph-voice" className="w-56" value={f.voice} onChange={(e) => state.set("voice", e.target.value)}>
            {s.voices.map((v) => <option key={v} value={v}>{VOICE_LABELS[v] ?? v}</option>)}
          </Select>
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="On a call" description={`${agentName} answers from its Knowledge, saves callers as customers and takes messages.`}>
        <SettingRow label="Book appointments" htmlFor="ph-book" description="Checks your calendar and books the time agreed.">
          <Switch id="ph-book" label="Book appointments" checked={f.canBook} onChange={(v) => state.set("canBook", v)} />
        </SettingRow>
        <SettingRow label="Transfer to a person" htmlFor="ph-transfer" description="When a caller asks for someone, or is upset. Empty: it takes a message instead.">
          <Input id="ph-transfer" className="w-56 font-mono" inputMode="tel" placeholder="+15125550199" value={f.transferTo} onChange={(e) => state.set("transferTo", e.target.value)} />
        </SettingRow>
        <SettingRow label="Longest call" htmlFor="ph-length" description="It wraps up politely before this.">
          <Select id="ph-length" className="w-40" value={String(f.maxMinutes)} onChange={(e) => state.set("maxMinutes", Number(e.target.value))}>
            {LENGTHS.map((m) => <option key={m} value={m}>{m} minutes</option>)}
          </Select>
        </SettingRow>
      </SettingsSection>
    </>
  );
}
