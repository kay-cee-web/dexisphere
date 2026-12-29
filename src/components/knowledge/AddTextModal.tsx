"use client";

import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { TextField } from "@/components/ui/TextField";
import { MAX_TEXT } from "@/data/knowledge";

type Props = { agentName: string; onAdd: (title: string, text: string) => Promise<string | null>; onClose: () => void };

/** Paste anything: FAQs, a price list, how the business works. Mount it only while open. */
export function AddTextModal({ agentName, onAdd, onClose }: Props) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return setError("Paste or type the text first.");
    setSaving(true);
    const refusal = await onAdd(title.trim(), text);
    setSaving(false);
    if (refusal) setError(refusal);
    else onClose();
  }

  return (
    <Modal open onClose={onClose} size="lg" title="Add text" description={`FAQs, prices, policies, how you work — anything ${agentName} should answer from.`}>
      <form onSubmit={submit} className="grid gap-4" noValidate>
        {error && <Alert>{error}</Alert>}
        <TextField
          id="knowledge-title"
          label="Title"
          placeholder="Frequently asked questions"
          hint="Shown in the list and when the agent says where an answer came from."
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <Field id="knowledge-text" label="Text" hint={`${text.length.toLocaleString()} of ${MAX_TEXT.toLocaleString()} characters`}>
          <Textarea
            id="knowledge-text"
            rows={12}
            maxLength={MAX_TEXT}
            placeholder={"Do you offer gift cards?\nYes — from $50, by email or in the studio.\n\nHow do I cancel a booking?\nAt least 24 hours ahead, by reply or on the booking page."}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setError("");
            }}
          />
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Add text
          </Button>
        </div>
      </form>
    </Modal>
  );
}
