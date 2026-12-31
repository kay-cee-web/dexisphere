"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextField } from "@/components/ui/TextField";
import { Textarea } from "@/components/ui/Textarea";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { fetchReminders } from "@/services/appointmentReminders";
import { createAppointment, type NewAppointment } from "@/services/appointments";
import { WorkspaceConnectorFlows } from "@/components/plugins/ConnectorFlows";
import { CalendarPicker } from "./CalendarPicker";
import { MeetingFields, type MeetingChoice } from "./MeetingFields";
import { lastNotetakerLanguage } from "@/data/notetakerLanguages";

const LENGTHS = [15, 30, 45, 60, 90, 120];

/** datetime-local → ISO with the viewer's own offset. */
const toIso = (local: string) => (local ? new Date(local).toISOString() : "");

/** Records › Appointments › New appointment: who, when, and which calendars it goes on. */
export function NewAppointmentModal({ onClose, onBooked }: { onClose: () => void; onBooked: () => void }) {
  const config = useAsync(fetchReminders, [], "Could not load your calendars");
  return (
    <Modal open onClose={onClose} title="New appointment" description="It goes on the calendars you tick, and the person gets a reminder before it.">
      {config.data ? (
        // Connecting Zoom in place re-reads the settings, so the form knows a link will be made.
        <WorkspaceConnectorFlows onChanged={config.reload}>
          <AppointmentForm connected={config.data.connectedCalendars} defaults={config.data.settings.calendars} zoom={config.data.zoom} onClose={onClose} onBooked={onBooked} />
        </WorkspaceConnectorFlows>
      ) : config.status === "error" ? <Alert>{config.error}</Alert> : <Skeleton className="h-96" />}
    </Modal>
  );
}

type FormProps = { connected: string[]; defaults: string[]; zoom: { connected: boolean; ready: boolean }; onClose: () => void; onBooked: () => void };

function AppointmentForm({ connected, defaults, zoom, onClose, onBooked }: FormProps) {
  const [f, setF] = useState({ title: "", when: "", length: 30, name: "", email: "", phone: "", location: "", notes: "" });
  const [calendars, setCalendars] = useState<string[]>(defaults.filter((c) => connected.includes(c)));
  const [call, setCall] = useState<MeetingChoice>(() => ({ platform: "", url: "", notetaker: false, language: lastNotetakerLanguage() }));
  const [clash, setClash] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof f, v: string | number) => { setF((x) => ({ ...x, [k]: v })); setClash(""); setError(""); };

  async function book(allowOverlap = false) {
    if (!f.title.trim() || !f.when) return setError("Give it a title and a time.");
    setSaving(true);
    setError("");
    const input: NewAppointment = {
      title: f.title.trim(), startAt: toIso(f.when), durationMinutes: f.length, attendeeName: f.name.trim(), attendeeEmail: f.email.trim(),
      attendeePhone: f.phone.trim(), location: f.location.trim(), description: f.notes.trim(), calendars, allowOverlap,
      meetingPlatform: call.platform, meetingUrl: call.url.trim(), notetaker: call.notetaker, notetakerLanguage: call.language,
    };
    try {
      const out = await createAppointment(input);
      if ("clash" in out) return setClash(out.clash);
      toast.success("Appointment booked.");
      onBooked();
      onClose();
    } catch (err) {
      const message = extractApiError(err, "Could not book the appointment");
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-4">
      {error && <Alert>{error}</Alert>}
      {clash && <Alert>That time overlaps &ldquo;{clash}&rdquo;. Pick another time, or book it anyway.</Alert>}
      <TextField id="na-title" label="Title" placeholder="Deep tissue massage" value={f.title} onChange={(e) => set("title", e.target.value)} />
      <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
        <TextField id="na-when" label="When" type="datetime-local" value={f.when} onChange={(e) => set("when", e.target.value)} />
        <div className="grid gap-1.5">
          <label htmlFor="na-length" className="text-sm font-medium text-ink">Length</label>
          <Select id="na-length" value={String(f.length)} onChange={(e) => set("length", Number(e.target.value))}>
            {LENGTHS.map((m) => <option key={m} value={m}>{m} minutes</option>)}
          </Select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField id="na-name" label="With" placeholder="Jenna Brooks" value={f.name} onChange={(e) => set("name", e.target.value)} />
        <TextField id="na-email" label="Email" type="email" placeholder="jenna@example.com" value={f.email} onChange={(e) => set("email", e.target.value)} />
        <TextField id="na-phone" label="Phone" inputMode="tel" placeholder="+15125550148" value={f.phone} onChange={(e) => set("phone", e.target.value)} />
      </div>
      <MeetingFields value={call} onChange={(c) => { setCall(c); setError(""); }} ebunode={connected.includes("ebunode")} googleTicked={calendars.includes("google")} zoom={zoom} />
      {!call.platform && <TextField id="na-where" label="Where" placeholder="1204 Elm St, Austin" value={f.location} onChange={(e) => set("location", e.target.value)} />}
      <div className="grid gap-1.5">
        <label htmlFor="na-notes" className="text-sm font-medium text-ink">Notes</label>
        <Textarea id="na-notes" rows={2} value={f.notes} onChange={(e) => set("notes", e.target.value)} />
      </div>
      <div className="grid gap-2">
        <p className="text-sm font-medium text-ink">Add it to</p>
        <CalendarPicker id="na-cal" connected={connected} value={calendars} onChange={setCalendars} />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        {clash && <Button variant="secondary" loading={saving} onClick={() => void book(true)}>Book anyway</Button>}
        <Button loading={saving} onClick={() => void book()}>Book</Button>
      </div>
    </div>
  );
}
