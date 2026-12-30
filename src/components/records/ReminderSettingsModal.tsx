"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { SwitchField } from "@/components/ui/SwitchField";
import { Textarea } from "@/components/ui/Textarea";
import { CalendarPicker } from "./CalendarPicker";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { fetchReminders, saveReminders } from "@/services/appointmentReminders";
import type { ReminderConfig, ReminderSettings } from "@/types/reminders";

const HOUR_LABELS: Record<number, string> = { 2: "2 hours before", 24: "1 day before", 48: "2 days before" };

/** Records › Appointments › Reminders: when and how the people booked are reminded. */
export function ReminderSettingsModal({ onClose }: { onClose: () => void }) {
  const remote = useAsync(fetchReminders, [], "Could not load the reminder settings");
  return (
    <Modal open onClose={onClose} title="Appointment settings" description="Where bookings go, and the reminder everyone booked gets before their appointment.">
      {remote.data ? <ReminderForm config={remote.data} onClose={onClose} /> : remote.status === "error" ? <Alert>{remote.error}</Alert> : <Skeleton className="h-80" />}
    </Modal>
  );
}

function ReminderForm({ config, onClose }: { config: ReminderConfig; onClose: () => void }) {
  const [s, setS] = useState<ReminderSettings>(config.settings);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = <K extends keyof ReminderSettings>(k: K, v: ReminderSettings[K]) => setS((x) => ({ ...x, [k]: v }));

  async function save() {
    setSaving(true);
    setError("");
    try {
      await saveReminders(s);
      toast.success("Appointment settings saved.");
      onClose();
    } catch (err) {
      const message = extractApiError(err, "Could not save the reminder settings");
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-5">
      {error && <Alert>{error}</Alert>}
      <div className="grid gap-2 border-b border-line pb-5">
        <p className="text-sm font-medium text-ink">Put bookings on</p>
        <p className="text-xs text-muted">The calendars ticked on every new booking, including the ones your agents make on calls, website chat and chat. You can change them on each booking.</p>
        <CalendarPicker id="rm-cal" connected={config.connectedCalendars} value={s.calendars} onChange={(v) => set("calendars", v)} />
      </div>
      <SwitchField id="rm-on" label="Send reminders" hint={`${config.sent30d} sent in the last 30 days.`} checked={s.enabled} onChange={(v) => set("enabled", v)} />
      {s.enabled && (
        <>
          <div className="flex items-center justify-between gap-4">
            <label htmlFor="rm-hours" className="text-sm font-medium text-ink">When</label>
            <Select id="rm-hours" className="w-48" value={String(s.hours)} onChange={(e) => set("hours", Number(e.target.value))}>
              {config.hours.map((h) => <option key={h} value={h}>{HOUR_LABELS[h] ?? `${h} hours before`}</option>)}
            </Select>
          </div>
          <SwitchField
            id="rm-sms"
            label="By text"
            hint={config.smsFrom ? `From ${config.smsFrom}. Counts toward your plan's SMS allowance.` : "No number to text from yet: give an agent a phone number (agent Settings › Phone), or add a Twilio sender."}
            checked={s.sms}
            onChange={(v) => set("sms", v)}
          />
          <SwitchField id="rm-email" label="By email" hint="Replies come to your email address." checked={s.email} onChange={(v) => set("email", v)} />
          <div className="grid gap-1.5">
            <label htmlFor="rm-name" className="text-sm font-medium text-ink">Business name</label>
            <Input id="rm-name" maxLength={80} placeholder={config.defaults.businessName} value={s.businessName} onChange={(e) => set("businessName", e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="rm-msg" className="text-sm font-medium text-ink">The reminder</label>
            <Textarea id="rm-msg" rows={3} maxLength={320} placeholder={config.defaults.message} value={s.message} onChange={(e) => set("message", e.target.value)} />
            <p className="text-xs text-muted">
              Empty sends the wording shown. <span className="font-mono">{"{name}"}</span> is their first name, <span className="font-mono">{"{business}"}</span>,{" "}
              <span className="font-mono">{"{when}"}</span> the time in their zone, <span className="font-mono">{"{change}"}</span> how to change it.
            </p>
          </div>
        </>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button loading={saving} onClick={() => void save()}>Save</Button>
      </div>
    </div>
  );
}
