"use client";

import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { SwitchField } from "@/components/ui/SwitchField";
import { TextField } from "@/components/ui/TextField";

type Props = { agentName: string; maxPages: number; onAdd: (url: string, wholeSite: boolean) => Promise<string | null>; onClose: () => void };

/** A page, or a whole site read page by page. Mount it only while open. */
export function AddWebsiteModal({ agentName, maxPages, onAdd, onClose }: Props) {
  const [url, setUrl] = useState("");
  const [wholeSite, setWholeSite] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!url.trim()) return setError("Enter the website address.");
    setSaving(true);
    const refusal = await onAdd(url.trim(), wholeSite);
    setSaving(false);
    if (refusal) setError(refusal);
    else onClose();
  }

  return (
    <Modal open onClose={onClose} size="sm" title="Add a website" description={`${agentName} reads it and answers from what it says.`}>
      <form onSubmit={submit} className="grid gap-4" noValidate>
        {error && <Alert>{error}</Alert>}
        <TextField
          id="knowledge-url"
          type="url"
          inputMode="url"
          label="Website address"
          placeholder="glowstudio.com/pricing"
          autoComplete="off"
          autoFocus
          value={url}
          onChange={(event) => {
            setUrl(event.target.value);
            setError("");
          }}
        />
        <SwitchField
          id="knowledge-whole-site"
          label="Read the whole website"
          hint={wholeSite ? `Follows its links and reads up to ${maxPages} pages of the same site.` : "Reads this one page only."}
          checked={wholeSite}
          onChange={setWholeSite}
        />
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Add website
          </Button>
        </div>
      </form>
    </Modal>
  );
}
