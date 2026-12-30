"use client";

import { SettingRow, SettingsSection } from "@/components/settings/SettingsSection";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { Textarea } from "@/components/ui/Textarea";
import { ASK_EMAIL_OPTIONS, POSITION_OPTIONS } from "@/data/websiteChat";
import type { WebsiteChatSettingsState } from "@/hooks/useWebsiteChatSettings";
import type { AskEmail, WidgetPosition } from "@/types/websiteChat";

/** How the chat looks and what it may do. Every field edits the local draft; the Save bar sends it. */
export function WebsiteChatFields({ state, agentName }: { state: WebsiteChatSettingsState; agentName: string }) {
  const f = state.form;
  if (!f) return null;

  return (
    <>
      <SettingsSection title="Look" description="How the chat appears on your site.">
        <SettingRow label="Name in the header" htmlFor="wc-title" description="Visitors see this at the top of the chat.">
          <Input id="wc-title" className="w-64" maxLength={80} placeholder={agentName} value={f.title} onChange={(e) => state.set("title", e.target.value)} />
        </SettingRow>
        <SettingRow label="Colour" htmlFor="wc-color" description="Your brand colour, for the button, header and the visitor's messages.">
          <div className="flex items-center gap-2">
            <input
              id="wc-color"
              type="color"
              value={f.color}
              onChange={(e) => state.set("color", e.target.value)}
              className="size-10 cursor-pointer rounded-lg border border-line bg-surface p-1"
              aria-label="Pick a colour"
            />
            <Input className="w-28 font-mono" aria-label="Colour code" maxLength={7} value={f.color} onChange={(e) => state.set("color", e.target.value)} />
          </div>
        </SettingRow>
        <SettingRow label="Button label" htmlFor="wc-launcher" description="Short text beside the chat button. Leave empty for the icon alone.">
          <Input id="wc-launcher" className="w-64" maxLength={40} placeholder="Chat with us" value={f.launcherText} onChange={(e) => state.set("launcherText", e.target.value)} />
        </SettingRow>
        <SettingRow label="Position" htmlFor="wc-position">
          <Select id="wc-position" className="w-48" value={f.position} onChange={(e) => state.set("position", e.target.value as WidgetPosition)}>
            {POSITION_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </Select>
        </SettingRow>
        <div className="grid gap-2 p-4">
          <label htmlFor="wc-greeting" className="text-sm font-medium text-ink">First message</label>
          <Textarea id="wc-greeting" rows={2} maxLength={500} value={f.greeting} onChange={(e) => state.set("greeting", e.target.value)} />
          <p className="text-sm text-muted">The first thing visitors read. Say what {agentName} can help with.</p>
        </div>
      </SettingsSection>

      <SettingsSection title="Behaviour" description={`What ${agentName} may do in the chat. It answers from its Knowledge tab and never sends campaigns.`}>
        <SettingRow label="Ask for name and email" htmlFor="wc-ask" description="Saved as a customer on the chat's own list, so you can follow up.">
          <Select id="wc-ask" className="w-60" value={f.askEmail} onChange={(e) => state.set("askEmail", e.target.value as AskEmail)}>
            {ASK_EMAIL_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </Select>
        </SettingRow>
        <SettingRow label="Book appointments" description="Checks your calendar and books visitors in.">
          <Switch id="wc-book" label="Book appointments" checked={f.canBook} onChange={(v) => state.set("canBook", v)} />
        </SettingRow>
        <SettingRow label="Replies a day" htmlFor="wc-limit" description="After this many, new questions go to you instead. Each reply uses your tokens like a chat message.">
          <Input id="wc-limit" type="number" min={1} max={5000} className="w-28 font-mono" value={f.dailyLimit} onChange={(e) => state.set("dailyLimit", Math.max(1, Number(e.target.value) || 1))} />
        </SettingRow>
        <div className="grid gap-2 p-4">
          <label htmlFor="wc-domains" className="text-sm font-medium text-ink">Websites it may run on</label>
          <Textarea
            id="wc-domains"
            rows={2}
            placeholder={"glowstudio.com\nshop.glowstudio.com"}
            value={f.allowedDomains.join("\n")}
            onChange={(e) => state.set("allowedDomains", e.target.value.split(/[\n,]+/).map((d) => d.trim()).filter(Boolean))}
          />
          <p className="text-sm text-muted">One per line; subdomains are included. Leave empty to allow any site — then anyone who copies your code can use your tokens.</p>
        </div>
      </SettingsSection>
    </>
  );
}
