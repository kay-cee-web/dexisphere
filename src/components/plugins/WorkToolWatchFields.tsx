"use client";

import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { isSetUp, type Connections } from "@/types/connector";
import type { WorkToolEvent } from "@/types/workTool";

/**
 * Where a watcher's or an app's updates go (`notify_channel`, backend
 * 2026-12-30): `owner` is the user's own WhatsApp or Telegram — their briefing
 * channel, else an agent's linked chat — so it works with no number typed in.
 * Slack and a Telegram channel are offered once connected. `none` sends
 * nothing: the connection only starts flows.
 */
const OWNER = { value: "owner", label: "Me — my WhatsApp or Telegram" };
const NONE = { value: "none", label: "Nowhere — only start flows" };
const SHARED = [
  { connector: "slack", value: "slack", label: "Slack" },
  { connector: "telegram_channel", value: "telegram_channel", label: "Telegram channel" },
];

export type NotifyChannel = { value: string; label: string };

export const notifyChannelsIn = (connections: Connections | null): NotifyChannel[] => [
  OWNER,
  ...SHARED.filter((channel) => isSetUp(connections?.state[channel.connector])),
  NONE,
];

/** Watchers tell the owner; apps stay quiet unless asked, since most run flows. */
export const defaultNotify = (app: boolean) => (app ? NONE.value : OWNER.value);

type Props = {
  idPrefix: string;
  events: WorkToolEvent[];
  watch: string[];
  onWatch: (watch: string[]) => void;
  channels: NotifyChannel[];
  notify: string;
  onNotify: (value: string) => void;
  /** An app's events start flows; a watcher's are things to hear about. */
  app?: boolean;
  error?: string;
};

/** What to watch for, and where to say so. Not for a speak connector, which has neither. */
export function WorkToolWatchFields({ idPrefix, events, watch, onWatch, channels, notify, onNotify, app, error }: Props) {
  const toggle = (value: string) =>
    onWatch(watch.includes(value) ? watch.filter((v) => v !== value) : [...watch, value]);

  return (
    <>
      {events.length > 1 && (
        <fieldset className="grid gap-2">
          <legend className="pb-1 text-sm font-medium">{app ? "Watch for" : "Tell me about"}</legend>
          {events.map((event) => (
            <Checkbox
              key={event.value}
              id={`${idPrefix}-watch-${event.value}`}
              label={event.label}
              checked={watch.includes(event.value)}
              onChange={() => toggle(event.value)}
            />
          ))}
        </fieldset>
      )}
      <Field
        id={`${idPrefix}-notify`}
        label={app ? "Also tell me in" : "Tell me in"}
        error={error}
        hint={app ? "Flows that start from it run either way." : undefined}
      >
        <Select id={`${idPrefix}-notify`} value={notify} onChange={(e) => onNotify(e.target.value)}>
          {channels.map((channel) => (
            <option key={channel.value} value={channel.value}>{channel.label}</option>
          ))}
        </Select>
      </Field>
    </>
  );
}
