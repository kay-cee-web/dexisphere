"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CHANNEL_LOOK, EVENT_LOOK } from "@/data/conversations";
import { cn } from "@/lib/cn";
import { formatDate, formatDateTime } from "@/lib/format";
import type { HistoryEvent } from "@/types/conversations";

const TINT: Partial<Record<HistoryEvent["type"], string>> = {
  conversation: "bg-accent-soft text-accent",
  call: "bg-warn-soft text-warn",
  appointment: "bg-teal-soft text-teal",
  payment: "bg-good-soft text-good",
};

/** Same-day events sit under one date heading. */
function byDay(events: HistoryEvent[]) {
  const days: { day: string; events: HistoryEvent[] }[] = [];
  for (const e of events) {
    const day = formatDate(e.at);
    const last = days.at(-1);
    if (last && last.day === day) last.events.push(e);
    else days.push({ day, events: [e] });
  }
  return days;
}

/** Everything that happened with the customer, newest first, each linking to its own record. */
export function CustomerTimeline({ events }: { events: HistoryEvent[] }) {
  if (!events.length) {
    return <p className="rounded-[14px] border border-dashed border-line p-8 text-center text-sm text-muted">Nothing here yet.</p>;
  }

  return (
    <ol className="grid gap-6">
      {byDay(events).map(({ day, events: list }) => (
        <li key={day} className="grid gap-2">
          <h3 className="text-xs font-medium uppercase tracking-wide text-muted">{day}</h3>
          <ol className="grid overflow-hidden rounded-[14px] border border-line bg-surface">
            {list.map((e) => {
              const look = e.type === "conversation" && e.channel in CHANNEL_LOOK ? CHANNEL_LOOK[e.channel as keyof typeof CHANNEL_LOOK] : EVENT_LOOK[e.type];
              const Icon = look.icon;
              const body = (
                <>
                  <span className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg", TINT[e.type] ?? "bg-raised text-muted")}>
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="grid min-w-0 flex-1 gap-0.5">
                    <span className="flex items-baseline gap-3">
                      <span className="min-w-0 flex-1 text-sm font-medium text-ink">{e.title}</span>
                      <span className="shrink-0 font-mono text-[11px] text-muted">{formatDateTime(e.at).split(", ").at(-1)}</span>
                    </span>
                    {e.detail && <span className="line-clamp-2 text-sm text-muted">{e.detail}</span>}
                  </span>
                  {e.link && <ArrowUpRight className="mt-1 size-4 shrink-0 text-faint transition-colors group-hover:text-ink" aria-hidden />}
                </>
              );
              return (
                <li key={e.key} className="border-b border-line last:border-b-0">
                  {e.link ? (
                    <Link href={e.link} className="group flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-raised/50">{body}</Link>
                  ) : (
                    <div className="flex items-start gap-3 px-4 py-3.5">{body}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </li>
      ))}
    </ol>
  );
}
