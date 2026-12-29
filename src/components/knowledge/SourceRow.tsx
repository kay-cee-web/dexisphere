"use client";

import { Eye, RefreshCw, Trash2 } from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";
import { Pill } from "@/components/ui/Pill";
import { Spinner } from "@/components/ui/Spinner";
import { STATUS_LOOK, TYPE_LOOK } from "@/data/knowledge";
import { countOf, timeAgo } from "@/lib/format";
import { isReading } from "@/lib/knowledge/normalize";
import type { KnowledgeSource } from "@/types/knowledge";

type Props = { source: KnowledgeSource; busy: boolean; onOpen: () => void; onRefresh: () => void; onRemove: () => void };

/** What was read from a source, in a line: "Website · 12 pages · 340 KB · read 2 min ago". */
function metaOf(s: KnowledgeSource) {
  const kind = s.type === "file" ? (s.fileName?.split(".").pop()?.toUpperCase() ?? "File") : TYPE_LOOK[s.type].label;
  const parts = [kind];
  if (s.status === "ready") {
    if (s.type === "url") parts.push(countOf(s.pages, "pages"));
    parts.push(s.size, countOf(s.passages, "passages"));
    if (s.readAt) parts.push(`read ${timeAgo(s.readAt)}`);
  } else if (s.type === "url") {
    parts.push(s.wholeSite ? "whole site" : "one page");
  }
  return parts.join(" · ");
}

export function SourceRow({ source, busy, onOpen, onRefresh, onRemove }: Props) {
  const { Icon } = TYPE_LOOK[source.type];
  const look = STATUS_LOOK[source.status];

  return (
    <li className="flex items-start gap-3 px-4 py-3.5">
      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-raised text-muted ring-1 ring-inset ring-line">
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="grid min-w-0 flex-1 gap-0.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <button type="button" onClick={onOpen} disabled={source.status !== "ready"} className="truncate text-left font-medium text-ink enabled:hover:underline disabled:cursor-default">
            {source.title}
          </button>
          <Pill tone={look.tone} dot={!isReading(source)}>
            {isReading(source) && <Spinner className="size-3" label={look.label} />}
            {look.label}
          </Pill>
        </div>
        <p className="truncate text-xs text-muted">
          {source.url && <span className="font-mono">{source.url.replace(/^https?:\/\//, "")} · </span>}
          {metaOf(source)}
        </p>
        {source.status === "failed" && source.error && <p className="text-xs text-bad">{source.error}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-0.5">
        {source.status === "ready" && (
          <IconButton label={`See what was read from ${source.title}`} onClick={onOpen}>
            <Eye />
          </IconButton>
        )}
        {source.canRefresh && (
          <IconButton label={`Read ${source.title} again`} disabled={busy || isReading(source)} onClick={onRefresh}>
            <RefreshCw className={busy ? "animate-spin" : undefined} />
          </IconButton>
        )}
        <IconButton label={`Remove ${source.title}`} onClick={onRemove}>
          <Trash2 />
        </IconButton>
      </div>
    </li>
  );
}
