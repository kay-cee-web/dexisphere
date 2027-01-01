"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TextField } from "@/components/ui/TextField";
import { extractApiError } from "@/lib/api/errors";
import { sendReviewRequest } from "@/services/reviews";

type Props = { onSent: () => void; onClose: () => void };

/** Ask one customer now, by text, email or both. */
export function AskReviewModal({ onSent, onClose }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      toast.success(await sendReviewRequest({ name, phone, email }));
      onSent();
    } catch (err) {
      const msg = extractApiError(err, "Could not send it");
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="Ask a customer for a review" description="They get your review message now, with the link to rate you.">
      <form onSubmit={submit} className="grid gap-4">
        {error && <Alert tone="bad">{error}</Alert>}
        <TextField id="ar-name" label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Olivia Park" />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="ar-phone" label="Mobile number" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(512) 555-0142" />
          <TextField id="ar-email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="olivia@gmail.com" />
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving} disabled={!phone.trim() && !email.trim()}>Send</Button>
        </div>
      </form>
    </Modal>
  );
}
