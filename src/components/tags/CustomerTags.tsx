"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { fetchTags, setCustomerTags } from "@/services/tags";
import type { Tag } from "@/types/tags";
import { TagPicker } from "./TagPicker";
import { TagPill } from "./TagPill";

type Props = { leadId: string; initial: Tag[] };

/** A customer's tags, edited in place: each change saves at once and rolls back if it fails. */
export function CustomerTags({ leadId, initial }: Props) {
  const all = useAsync(fetchTags, [], "Could not load tags");
  const [tags, setTags] = useState<Tag[]>(initial);
  const [extra, setExtra] = useState<Tag[]>([]);
  const pool = [...extra, ...(all.data ?? [])].filter((t, i, a) => a.findIndex((x) => x.id === t.id) === i);

  const save = async (ids: string[]) => {
    const before = tags;
    setTags(ids.map((id) => pool.find((t) => t.id === id) ?? before.find((t) => t.id === id)).filter((t): t is Tag => Boolean(t)));
    try {
      setTags(await setCustomerTags(leadId, ids));
    } catch (err) {
      setTags(before);
      toast.error(extractApiError(err, "Could not save the tags"));
    }
  };
  const toggle = (id: string) => void save(tags.some((t) => t.id === id) ? tags.filter((t) => t.id !== id).map((t) => t.id) : [...tags.map((t) => t.id), id]);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {tags.map((t) => <TagPill key={t.id} tag={t} onRemove={() => toggle(t.id)} />)}
      <TagPicker
        tags={pool}
        selected={tags.map((t) => t.id)}
        onToggle={toggle}
        onCreated={(t) => setExtra((x) => [t, ...x])}
        trigger={
          <span className="inline-flex h-6 items-center gap-1 rounded-full border border-dashed border-line px-2 text-xs text-muted hover:border-faint hover:text-ink">
            <Plus className="size-3" aria-hidden />{tags.length ? "Tag" : "Add a tag"}
          </span>
        }
      />
    </div>
  );
}
