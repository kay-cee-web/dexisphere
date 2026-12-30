"use client";

import { SettingRow, SettingsSection } from "@/components/settings/SettingsSection";
import { Switch } from "@/components/ui/Switch";
import { Textarea } from "@/components/ui/Textarea";
import type { PhoneSettingsState } from "@/hooks/usePhoneSettings";

/**
 * Missed-call text-back: a caller the agent couldn't help (missed, or the line
 * dropped before anything was said) gets one text from the number they called.
 * At most once a day per caller, never to someone who asked not to be contacted.
 */
export function MissedCallText({ state, agentName }: { state: PhoneSettingsState; agentName: string }) {
  const f = state.form;
  const s = state.settings;
  if (!f || !s) return null;

  const bought = Boolean(f.phoneNumberId);
  const number = s.line?.phoneNumber || (bought ? s.numbers.find((n) => n.id === f.phoneNumberId)?.number : s.senders.find((x) => x.id === f.senderId)?.number) || "";
  const cost = bought
    ? `Each text costs ${s.textTokensLocal.toLocaleString()} tokens (${s.textTokensAbroad.toLocaleString()} to another country) and counts toward your plan's SMS allowance.`
    : "Texts go through your own Twilio account and count toward your plan's SMS allowance.";

  return (
    <SettingsSection
      title="When a call is missed"
      description={`If a call is missed or drops before anything is said, ${agentName} texts the caller${number ? ` from ${number}` : ""}, so they don't call someone else.`}
    >
      <SettingRow label="Text them back" htmlFor="ph-textback" description="Once a day per caller at most. Never to anyone who asked not to be contacted.">
        <Switch id="ph-textback" label="Text them back" checked={f.textBack} onChange={(v) => state.set("textBack", v)} />
      </SettingRow>
      {f.textBack && (
        <div className="grid gap-2 p-4">
          <label htmlFor="ph-textback-msg" className="text-sm font-medium text-ink">The text</label>
          <Textarea
            id="ph-textback-msg"
            rows={2}
            maxLength={320}
            placeholder={s.textBackExample}
            value={f.textBackMessage}
            onChange={(e) => state.set("textBackMessage", e.target.value)}
          />
          <p className="text-sm text-muted">
            Empty sends the wording shown. <span className="font-mono text-xs">{"{agent}"}</span> becomes {agentName}. {cost}
          </p>
          {number.startsWith("+1") && (
            <p className="text-xs text-muted">
              Texting US and Canadian customers from a US number needs the number registered for business texting (A2P 10DLC) with Twilio first, or carriers block it. Each call shows whether its text arrived.
            </p>
          )}
        </div>
      )}
    </SettingsSection>
  );
}
