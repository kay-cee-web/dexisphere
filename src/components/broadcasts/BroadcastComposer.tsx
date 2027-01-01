"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { TextField } from "@/components/ui/TextField";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { defaultSender } from "@/lib/campaigns/sender";
import { createBroadcast } from "@/services/broadcasts";
import { fetchCampaignSenders } from "@/services/campaignSenders";
import { fetchTags } from "@/services/tags";
import type { BroadcastChannel, BroadcastInput, BroadcastsState } from "@/types/tags";
import { AudiencePicker } from "./AudiencePicker";
import { BroadcastFields } from "./BroadcastFields";

type Props = { options: BroadcastsState; onSent: () => void; onClose: () => void };

const CHANNELS: { value: BroadcastChannel; label: string }[] = [{ value: "sms", label: "Text" }, { value: "whatsapp", label: "WhatsApp" }, { value: "email", label: "Email" }];

/** A new broadcast: who it goes to, the message, and when. */
export function BroadcastComposer({ options, onSent, onClose }: Props) {
  const tags = useAsync(fetchTags, [], "Could not load tags");
  const senders = useAsync(fetchCampaignSenders, [], "Could not load senders");
  const [form, setForm] = useState<BroadcastInput>({
    name: "", channel: "sms", audience: { tagIds: [], listIds: [], match: "any" }, body: "", subject: "",
    lineId: options.lines[0]?.id ?? "", templateId: "", variables: {}, sender: "", sendAt: "",
  });
  const [later, setLater] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = <K extends keyof BroadcastInput>(k: K, v: BroadcastInput[K]) => setForm((f) => ({ ...f, [k]: v }));
  const sender = form.sender || (senders.data ? defaultSender(senders.data) : "");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await createBroadcast({ ...form, sender, sendAt: later ? form.sendAt : "" });
      toast.success(res.message || "Broadcast on its way.");
      onSent();
    } catch (err) {
      const msg = extractApiError(err, "Could not create the broadcast");
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} size="lg" title="New broadcast" description="One message to everyone with some tags. Anyone who opted out is always left out.">
      <form onSubmit={submit} className="grid gap-6">
        {error && <Alert tone="bad">{error}</Alert>}
        <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <TextField id="bc-name" label="Name (only you see it)" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Winter glow offer" maxLength={120} required />
          <SegmentedControl label="Send by" value={form.channel} onChange={(c) => set("channel", c)} options={CHANNELS} />
        </div>
        <AudiencePicker channel={form.channel} tags={tags.data ?? []} value={form.audience} onChange={(a) => set("audience", a)} />
        <div className="h-px bg-line" />
        <BroadcastFields form={{ ...form, sender }} set={set} lines={options.lines} templates={options.templates} senders={senders.data} />
        <div className="grid gap-3 rounded-xl border border-line p-4">
          <SegmentedControl label="When" value={later ? "later" : "now"} onChange={(v) => setLater(v === "later")} options={[{ value: "now", label: "Send now" }, { value: "later", label: "Schedule" }]} className="w-fit" />
          {later && <TextField id="bc-at" label="Send at (your time)" type="datetime-local" value={form.sendAt} onChange={(e) => set("sendAt", e.target.value)} required />}
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving} disabled={!form.name.trim() || !form.audience.tagIds.length}>
            {later ? "Schedule broadcast" : "Send broadcast"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
