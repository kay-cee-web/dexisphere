"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { InboxReport } from "@/types/team";

/** Thin bars, centred in their day's slot (which stays wide, for hovering). */
const BAR = "w-[62%] max-w-5";

type Day = InboxReport["daily"][number];
type Props = { daily: Day[] };

const dayLabel = (d: string, long = false) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", long ? { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" } : { month: "short", day: "numeric", timeZone: "UTC" });

/** A nice top for the axis: 1, 2 or 5 times a power of ten. */
const niceMax = (n: number) => {
  if (n <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(n));
  return ([1, 2, 5, 10].find((m) => m * p >= n) ?? 10) * p;
};

/** Conversations a day, split by who resolved them: the agent (slot 1) under a person (slot 2), the rest still open. */
export function DailyChart({ daily }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const top = niceMax(Math.max(0, ...daily.map((d) => d.conversations)));
  const every = daily.length > 45 ? 14 : daily.length > 10 ? 7 : 1;
  const h = hover !== null ? daily[hover] : null;

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-series-1" />Resolved by the agent</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-series-2" />Resolved by a person</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-line" />Still open</span>
        <button type="button" onClick={() => setTable((t) => !t)} className="ml-auto text-accent hover:underline">{table ? "Show chart" : "Show as table"}</button>
      </div>

      {table ? (
        <div className="max-h-80 overflow-y-auto rounded-xl border border-line">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface text-xs text-muted"><tr><th className="px-3 py-2 text-left font-medium">Day</th><th className="px-3 py-2 text-right font-medium">Conversations</th><th className="px-3 py-2 text-right font-medium">Agent</th><th className="px-3 py-2 text-right font-medium">Person</th></tr></thead>
            <tbody className="divide-y divide-line font-mono">
              {[...daily].reverse().map((d) => (
                <tr key={d.date}><td className="px-3 py-1.5 font-sans">{dayLabel(d.date, true)}</td><td className="px-3 py-1.5 text-right">{d.conversations}</td><td className="px-3 py-1.5 text-right">{d.ai}</td><td className="px-3 py-1.5 text-right">{d.person}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative grid grid-cols-[2rem_1fr] gap-2">
          <div className="relative h-56 font-mono text-[10px] text-muted">
            {[1, 0.5, 0].map((f) => <span key={f} className="absolute right-0 -translate-y-1/2" style={{ top: `${(1 - f) * 100}%` }}>{Math.round(top * f)}</span>)}
          </div>
          <div className="relative h-56" onMouseLeave={() => setHover(null)}>
            {[0, 0.5, 1].map((f) => <div key={f} className={cn("absolute inset-x-0 border-t", f === 1 ? "border-faint" : "border-line")} style={{ top: `${f * 100}%` }} />)}
            <div className="absolute inset-0 flex items-end gap-[2px]">
              {daily.map((d, i) => {
                const open = Math.max(0, d.conversations - d.ai - d.person);
                const seg = (n: number) => `${(n / top) * 100}%`;
                return (
                  <button
                    key={d.date}
                    type="button"
                    aria-label={`${dayLabel(d.date, true)}: ${d.conversations} conversations, ${d.ai} by the agent, ${d.person} by a person`}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    className={cn("flex h-full min-w-0 flex-1 flex-col-reverse items-center gap-[2px] rounded-t", hover === i && "bg-raised/70")}
                  >
                    {d.ai > 0 && <span className={cn(BAR, "bg-series-1", !d.person && !open && "rounded-t")} style={{ height: seg(d.ai) }} />}
                    {d.person > 0 && <span className={cn(BAR, "bg-series-2", !open && "rounded-t")} style={{ height: seg(d.person) }} />}
                    {open > 0 && <span className={cn(BAR, "rounded-t bg-line")} style={{ height: seg(open) }} />}
                  </button>
                );
              })}
            </div>
            {h && hover !== null && (
              <div
                role="status"
                className="pointer-events-none absolute top-2 z-10 grid w-44 gap-1 rounded-xl border border-line bg-surface p-2.5 text-xs shadow-float"
                style={{ left: `clamp(0px, calc(${((hover + 0.5) / daily.length) * 100}% - 88px), calc(100% - 176px))` }}
              >
                <p className="font-medium text-ink">{dayLabel(h.date, true)}</p>
                <p className="flex justify-between text-muted">Conversations<span className="font-mono text-ink">{h.conversations}</span></p>
                <p className="flex justify-between text-muted"><span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-sm bg-series-1" />Agent</span><span className="font-mono text-ink">{h.ai}</span></p>
                <p className="flex justify-between text-muted"><span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-sm bg-series-2" />Person</span><span className="font-mono text-ink">{h.person}</span></p>
              </div>
            )}
          </div>
          <div />
          <div className="flex font-mono text-[10px] text-muted">
            {daily.map((d, i) => <span key={d.date} className="min-w-0 flex-1 overflow-visible whitespace-nowrap">{(daily.length - 1 - i) % every === 0 ? dayLabel(d.date) : ""}</span>)}
          </div>
        </div>
      )}
    </div>
  );
}
