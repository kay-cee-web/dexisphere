"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Textarea } from "@/components/ui/Textarea";
import { TextField } from "@/components/ui/TextField";
import { extractApiError } from "@/lib/api/errors";
import { createSavedReply, updateSavedReply } from "@/services/team";
import type { SavedReply } from "@/types/team";

const TAGS = ["{first_name}", "{name}", "{business}", "{agent}"];

type Props = { reply: SavedReply | null; onSaved: (reply: SavedReply) => void; onCancel: () => void };

/** Add or edit one saved reply. The tags are filled in for each conversation it's used in. */
export function SavedReplyForm({ reply, onSaved, onCancel }: Props) {
  const [title, setTitle] = useState(reply?.title ?? "");
  const [body, setBody] = useState(reply?.body ?? "");
  const [shortcut, setShortcut] = useState(reply?.shortcut ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const input = { title, body, shortcut };
      const saved = reply ? await updateSavedReply(reply.id, input) : await createSavedReply(input);
      toast.success(reply ? "Saved." : "Saved reply added.");
      onSaved(saved);
    } catch (err) {
      const msg = extractApiError(err, "Could not save the reply");
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-xl border border-line bg-raised/40 p-4">
      {error && <Alert tone="bad">{error}</Alert>}
      <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
        <TextField id="sr-title" label="Name" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} required placeholder="Opening hours" />
        <TextField id="sr-short" label="Shortcut" value={shortcut} onChange={(e) => setShortcut(e.target.value.replace(/\s/g, ""))} maxLength={40} placeholder="hours" hint="Type /hours to use it" leading={<span className="font-mono text-xs">/</span>} />
      </div>
      <Field id="sr-body" label="Reply" hint={<>Filled in for each customer: {TAGS.map((t) => <button key={t} type="button" onClick={() => setBody((b) => `${b}${t}`)} className="mr-1 rounded bg-surface px-1 font-mono text-[11px] text-ink ring-1 ring-inset ring-line hover:ring-faint">{t}</button>)}</>}>
        <Textarea id="sr-body" rows={4} value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} required placeholder="Hi {first_name}, we're open Monday to Saturday, 9am to 6pm." />
      </Field>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>
        <Button type="submit" size="sm" loading={saving} disabled={!title.trim() || !body.trim()}>{reply ? "Save" : "Add reply"}</Button>
      </div>
    </form>
  );
}
