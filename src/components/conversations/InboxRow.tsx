"use client";

import { CHANNEL_LOOK } from "@/data/conversations";
import { cn } from "@/lib/cn";
import { timeAgo } from "@/lib/format";
import { minutesOf, whoOf } from "@/lib/phone/normalize";
import { visitorOf } from "@/lib/websiteChat/normalize";
import type { InboxItem } from "@/types/conversations";
import { NotebookPen } from "lucide-react";
import { PersonAvatar } from "@/components/team/PersonAvatar";
import { ChannelAvatar } from "./ChannelAvatar";

/** Who, and the line under the name: the last thing said, or what the call was. */
export function rowText(item: InboxItem): { name: string; preview: string; attention: boolean; tag: string } {
  if (item.kind === "call") {
    const c = item.call;
    const missed = c.direction === "in" && c.duration === 0 && c.status !== "in_progress";
    const what = missed ? "Missed call" : c.direction === "in" ? "Called in" : "Agent called them";
    return {
      name: whoOf(c),
      preview: c.summary || `${what}${c.duration ? ` · ${minutesOf(c.duration)}` : ""}`,
      attention: missed,
      tag: missed ? "Missed" : "",
    };
  }
  if (item.kind === "email") {
    const e = item.email;
    const waiting = e.status === "drafted" || e.status === "needs_review";
    return {
      name: e.fromName || e.fromEmail,
      preview: `${e.subject} — ${e.summary || e.preview}`,
      attention: waiting,
      tag: e.status === "needs_review" ? "Needs you" : e.status === "drafted" ? "Approve" : e.status === "auto_sent" ? "Answered" : e.status === "sent" ? "Replied" : "",
    };
  }
  const c = item.chat;
  const last = c.lastMessage;
  const prefix = !last ? "" : last.role === "owner" ? "You: " : last.role === "agent" ? `${c.agentName || "Agent"}: ` : "";
  return {
    name: visitorOf(c),
    preview: last ? `${prefix}${last.text}` : CHANNEL_LOOK[item.channel].label,
    attention: c.unread || c.status === "waiting",
    tag: c.status === "waiting" ? "Waiting" : c.status === "human" ? "You" : c.status === "closed" ? "Closed" : "",
  };
}

type Props = { item: InboxItem; selected: boolean; onOpen: () => void };

/** One conversation or call in the inbox list. */
export function InboxRow({ item, selected, onOpen }: Props) {
  const t = rowText(item);
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        aria-current={selected || undefined}
        className={cn(
          "flex w-full items-start gap-3 border-b border-line px-4 py-3.5 text-left transition-colors",
          selected ? "bg-accent-soft" : "hover:bg-raised/60",
        )}
      >
        <ChannelAvatar name={t.name} channel={item.channel} />
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="flex items-center gap-2">
            <span className={cn("truncate text-sm text-ink", t.attention ? "font-semibold" : "font-medium")}>{t.name}</span>
            <span className="ml-auto shrink-0 font-mono text-[11px] text-muted">{timeAgo(item.at)}</span>
          </span>
          <span className="flex items-center gap-2">
            <span className={cn("line-clamp-1 text-xs", t.attention ? "text-ink" : "text-muted")}>{t.preview}</span>
            {t.tag && (
              <span
                className={cn(
                  "ml-auto shrink-0 rounded-full px-1.5 py-px text-[10px] font-medium",
                  t.tag === "Waiting" || t.tag === "Missed" || t.tag === "Needs you" ? "bg-warn-soft text-warn" : t.tag === "Approve" ? "bg-accent-soft text-accent" : "bg-raised text-muted",
                )}
              >
                {t.tag}
              </span>
            )}
            {t.attention && !t.tag && <span className="ml-auto size-2 shrink-0 rounded-full bg-accent" aria-label="New" />}
            {item.notes > 0 && (
              <span className={cn("inline-flex shrink-0 items-center gap-0.5 font-mono text-[10px] text-muted", !t.tag && !t.attention && "ml-auto")} title={`${item.notes} internal note${item.notes === 1 ? "" : "s"}`}>
                <NotebookPen className="size-3" aria-hidden />{item.notes}
              </span>
            )}
            {item.assignee && (
              <span title={`Assigned to ${item.assignee.name}`} className={cn("shrink-0", !t.tag && !t.attention && !item.notes && "ml-auto")}>
                <PersonAvatar name={item.assignee.name} picture={item.assignee.picture} size="xs" />
              </span>
            )}
          </span>
        </span>
      </button>
    </li>
  );
}
