"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Check, Plus, Search } from "lucide-react";
import { FloatingPanel } from "@/components/ui/FloatingPanel";
import { Input } from "@/components/ui/Input";
import { TAG_COLORS, TAG_LOOK } from "@/data/tags";
import { extractApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { createTag } from "@/services/tags";
import type { Tag } from "@/types/tags";

type Props = { tags: Tag[]; selected: string[]; onToggle: (id: string) => void; onCreated: (tag: Tag) => void; trigger: React.ReactNode; label?: string };

/** Pick tags: search, tick, or make a new one from what was typed. */
export function TagPicker({ tags, selected, onToggle, onCreated, trigger, label = "Tags" }: Props) {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const needle = q.trim().toLowerCase();
  const shown = tags.filter((t) => !needle || t.name.toLowerCase().includes(needle));
  const exact = tags.some((t) => t.name.toLowerCase() === needle);

  const make = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!needle || exact) return;
    setBusy(true);
    try {
      const tag = await createTag(q, TAG_COLORS[tags.length % TAG_COLORS.length]);
      onCreated(tag);
      onToggle(tag.id);
      setQ("");
    } catch (err) {
      toast.error(extractApiError(err, "Could not make the tag"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <FloatingPanel
      label={label}
      width={280}
      trigger={(props) => <button {...props} type="button" className="contents">{trigger}</button>}
    >
      {() => (
        <div className="grid gap-2 p-2">
          <form onSubmit={make}>
            <Input leading={<Search />} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find or make a tag" aria-label="Find or make a tag" maxLength={40} />
          </form>
          <ul className="grid max-h-64 gap-0.5 overflow-y-auto">
            {shown.map((t) => {
              const on = selected.includes(t.id);
              return (
                <li key={t.id}>
                  <button type="button" role="menuitemcheckbox" aria-checked={on} onClick={() => onToggle(t.id)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-ink hover:bg-raised">
                    <span className={cn("size-2 shrink-0 rounded-full", TAG_LOOK[t.color].dot)} aria-hidden />
                    <span className="min-w-0 flex-1 truncate">{t.name}</span>
                    {t.customers != null && <span className="font-mono text-[11px] text-muted">{t.customers}</span>}
                    <Check className={cn("size-3.5 text-accent", !on && "invisible")} aria-hidden />
                  </button>
                </li>
              );
            })}
            {shown.length === 0 && !needle && <li className="px-2 py-3 text-center text-xs text-muted">No tags yet. Type a name to make one.</li>}
          </ul>
          {needle && !exact && (
            <button type="button" disabled={busy} onClick={() => void make()} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-sm text-accent hover:bg-accent-soft disabled:opacity-60">
              <Plus className="size-3.5" aria-hidden />Make “{q.trim()}”
            </button>
          )}
        </div>
      )}
    </FloatingPanel>
  );
}
