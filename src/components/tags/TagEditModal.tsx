"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TextField } from "@/components/ui/TextField";
import { TAG_COLORS, TAG_LOOK } from "@/data/tags";
import { extractApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { createTag, updateTag } from "@/services/tags";
import type { Tag, TagColor } from "@/types/tags";
import { TagPill } from "./TagPill";

type Props = { tag: Tag | null; onSaved: (tag: Tag) => void; onClose: () => void };

/** Make a tag, or rename and recolour one. */
export function TagEditModal({ tag, onSaved, onClose }: Props) {
  const [name, setName] = useState(tag?.name ?? "");
  const [color, setColor] = useState<TagColor>(tag?.color ?? "blue");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const saved = tag ? await updateTag(tag.id, { name: name.trim(), color }) : await createTag(name, color);
      toast.success(tag ? "Saved." : `Tag “${saved.name}” made.`);
      onSaved(saved);
    } catch (err) {
      const msg = extractApiError(err, "Could not save the tag");
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={tag ? "Edit tag" : "New tag"} description="Tags group customers: send them a broadcast, a newsletter or a sequence, or let an agent work through them.">
      <form onSubmit={submit} className="grid gap-4">
        {error && <Alert tone="bad">{error}</Alert>}
        <TextField id="tag-name" label="Name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="VIP" required />
        <div className="grid gap-2">
          <p className="text-sm font-medium text-ink">Colour</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Colour">
            {TAG_COLORS.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={c} onClick={() => setColor(c)}
                className={cn("size-7 rounded-full ring-offset-2 ring-offset-surface", TAG_LOOK[c].dot, color === c && "ring-2 ring-ink")} />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          {name.trim() ? <TagPill tag={{ name: name.trim(), color }} /> : <span />}
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={saving} disabled={!name.trim()}>{tag ? "Save" : "Make tag"}</Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
