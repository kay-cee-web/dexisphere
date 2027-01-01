"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { SwitchField } from "@/components/ui/SwitchField";
import { Textarea } from "@/components/ui/Textarea";
import { TextField } from "@/components/ui/TextField";
import { extractApiError } from "@/lib/api/errors";
import { saveReviewSettings } from "@/services/reviews";
import type { ReviewSettings } from "@/types/review";

type Props = { settings: ReviewSettings; delays: number[]; defaultMessage: string; onSaved: (s: ReviewSettings) => void; onClose: () => void };

const delayWord = (h: number) => (h % 24 === 0 ? `${h / 24} ${h === 24 ? "day" : "days"}` : `${h} ${h === 1 ? "hour" : "hours"}`);

/** When review requests go out, where they point, and what they say. */
export function ReviewSettingsModal({ settings, delays, defaultMessage, onSaved, onClose }: Props) {
  const [form, setForm] = useState<ReviewSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = <K extends keyof ReviewSettings>(k: K, v: ReviewSettings[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await saveReviewSettings(form);
      toast.success(res.message || "Saved.");
      onSaved(res.settings);
    } catch (err) {
      const msg = extractApiError(err, "Could not save that");
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} size="lg" title="Review requests" description="A short text or email after a visit. Everyone who rates can go on to your review page, and low scores come to you first so you can make it right.">
      <form onSubmit={submit} className="grid gap-5">
        {error && <Alert tone="bad">{error}</Alert>}
        <SwitchField id="rv-on" label="Send review requests" hint="Each customer is asked at most once every 90 days." checked={form.enabled} onChange={(v) => set("enabled", v)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="rv-url" label="Your review page" type="url" value={form.reviewUrl} onChange={(e) => set("reviewUrl", e.target.value)} placeholder="https://g.page/r/…/review" hint="Google Business Profile › Ask for reviews › copy the link." />
          <TextField id="rv-name" label="Business name" value={form.businessName} onChange={(e) => set("businessName", e.target.value)} placeholder="Glow Studio" hint="Leave empty to use your business profile." />
        </div>
        <div className="grid gap-3 rounded-xl border border-line p-4">
          <p className="text-sm font-medium text-ink">Ask after</p>
          <SwitchField id="rv-appt" label="An appointment ends" hint="Not cancelled or no-shows." checked={form.afterAppointment} onChange={(v) => set("afterAppointment", v)} />
          <SwitchField id="rv-pay" label="A payment comes in" hint="From your connected payment accounts." checked={form.afterPayment} onChange={(v) => set("afterPayment", v)} />
          <label className="flex items-center justify-between gap-3 text-sm text-ink">
            Wait before asking
            <Select value={String(form.delayHours)} onChange={(e) => set("delayHours", Number(e.target.value))} className="w-36">
              {delays.map((h) => <option key={h} value={h}>{delayWord(h)}</option>)}
            </Select>
          </label>
        </div>
        <div className="grid gap-3 rounded-xl border border-line p-4">
          <p className="text-sm font-medium text-ink">Send by</p>
          <SwitchField id="rv-sms" label="Text message" hint="From an agent's phone line, or your Twilio number." checked={form.sms} onChange={(v) => set("sms", v)} />
          <SwitchField id="rv-email" label="Email" checked={form.email} onChange={(v) => set("email", v)} />
        </div>
        <Field id="rv-msg" label="Message" hint="{name} and {business} are filled in; {link} is the rating page (added at the end if you leave it out).">
          <Textarea id="rv-msg" rows={3} maxLength={320} value={form.message} onChange={(e) => set("message", e.target.value)} placeholder={defaultMessage} />
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>Save</Button>
        </div>
      </form>
    </Modal>
  );
}
