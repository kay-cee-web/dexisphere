"use client";

import { Check, UsersRound } from "lucide-react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Skeleton } from "@/components/ui/Skeleton";
import { TAG_LOOK } from "@/data/tags";
import { useAsync } from "@/hooks/useAsync";
import { cn } from "@/lib/cn";
import { previewBroadcast } from "@/services/broadcasts";
import type { Audience, BroadcastChannel, Tag } from "@/types/tags";

type Props = { channel: BroadcastChannel; tags: Tag[]; value: Audience; onChange: (a: Audience) => void };

const toggle = (arr: string[], id: string) => (arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);
const WHAT = { sms: "a text", whatsapp: "a WhatsApp message", email: "an email" };

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={cn("inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors", on ? "border-accent bg-accent-soft text-ink" : "border-line text-muted hover:border-faint hover:text-ink")}>
      {on && <Check className="size-3.5 text-accent" aria-hidden />}
      {children}
    </button>
  );
}

/** Who it goes to: tags (lists became tags), and how many of them it will really reach on this channel. */
export function AudiencePicker({ channel, tags, value, onChange }: Props) {
  const empty = !value.tagIds.length && !value.listIds.length;
  const key = `${channel}|${value.match}|${value.tagIds.join(",")}|${value.listIds.join(",")}`;
  const preview = useAsync(() => (empty ? Promise.resolve(null) : previewBroadcast(channel, value)), [key], "Could not count them");
  const p = preview.data;

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-ink">Send to customers tagged</p>
          {value.tagIds.length > 1 && (
            <SegmentedControl label="Match" value={value.match} onChange={(m) => onChange({ ...value, match: m })} options={[{ value: "any", label: "Any of them" }, { value: "all", label: "All of them" }]} />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <Chip key={t.id} on={value.tagIds.includes(t.id)} onClick={() => onChange({ ...value, tagIds: toggle(value.tagIds, t.id) })}>
              <span className={cn("size-2 rounded-full", TAG_LOOK[t.color].dot)} aria-hidden />{t.name}<span className="font-mono text-[11px] text-muted">{t.customers ?? ""}</span>
            </Chip>
          ))}
          {!tags.length && <p className="text-xs text-muted">No tags yet. Make them in Records › Tags, tag customers on their page, or let an agent do it.</p>}
        </div>
      </div>
      <div className="flex items-start gap-3 rounded-xl bg-raised/60 p-3 ring-1 ring-inset ring-line">
        <UsersRound className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
        {empty ? (
          <p className="text-sm text-muted">Pick at least one tag.</p>
        ) : !p ? (
          <Skeleton className="h-5 w-64 rounded" />
        ) : (
          <div className="grid gap-0.5 text-sm">
            <p className="text-ink"><span className="font-mono font-semibold">{p.reachable.toLocaleString()}</span> of {p.total.toLocaleString()} customers will get {WHAT[channel]}.</p>
            {p.total > p.reachable && (
              <p className="text-xs text-muted">
                Left out: {[p.skipped.no_contact && `${p.skipped.no_contact} with no ${channel === "email" ? "email" : "mobile number"}`, p.skipped.opted_out && `${p.skipped.opted_out} who opted out`, p.skipped.duplicate && `${p.skipped.duplicate} duplicates`].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
