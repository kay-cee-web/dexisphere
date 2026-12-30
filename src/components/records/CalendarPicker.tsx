"use client";

import { ConnectorLogo } from "@/components/plugins/ConnectorLogo";
import { Checkbox } from "@/components/ui/Checkbox";
import { CALENDARS, calendarConnector } from "@/data/calendars";

type Props = {
  id: string;
  /** The calendars the workspace has connected. */
  connected: string[];
  value: string[];
  onChange: (next: string[]) => void;
};

/** Which calendars an appointment goes on: one tick per connected calendar. */
export function CalendarPicker({ id, connected, value, onChange }: Props) {
  const options = CALENDARS.filter((c) => connected.includes(c.key));

  if (!options.length) {
    return (
      <p className="text-sm text-muted">
        No calendar is connected yet. Connect Google Calendar, Outlook or Ebunode in an agent&apos;s Plugins, and bookings go on it too.
      </p>
    );
  }

  const toggle = (key: string, on: boolean) => onChange(on ? [...new Set([...value, key])] : value.filter((k) => k !== key));

  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2">
      {options.map((c) => {
        const connector = calendarConnector(c.key);
        return (
          <Checkbox
            key={c.key}
            id={`${id}-${c.key}`}
            checked={value.includes(c.key)}
            onChange={(e) => toggle(c.key, e.target.checked)}
            label={
              <span className="inline-flex items-center gap-2 text-ink">
                {connector && <ConnectorLogo connector={connector} className="size-5 rounded-md" />}
                {c.label}
              </span>
            }
          />
        );
      })}
    </div>
  );
}
