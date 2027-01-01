"use client";

import { useState } from "react";

type Props = { heatmap: number[][]; timezone: string };

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const hourWord = (h: number) => (h === 0 ? "12am" : h < 12 ? `${h}am` : h === 12 ? "12pm" : `${h - 12}pm`);

/** When customers write, by weekday and hour, in the workspace's time zone: one hue, lighter to darker. */
export function Heatmap({ heatmap, timezone }: Props) {
  const [hover, setHover] = useState<{ d: number; h: number } | null>(null);
  const max = Math.max(1, ...heatmap.flat());
  const busiest = heatmap.flatMap((row, d) => row.map((n, h) => ({ n, d, h }))).sort((a, b) => b.n - a.n)[0];
  const cell = hover ? heatmap[hover.d]?.[hover.h] ?? 0 : null;

  return (
    <div className="grid gap-3">
      <p className="min-h-5 text-xs text-muted">
        {hover && cell !== null
          ? <><span className="font-medium text-ink">{DAYS[hover.d]} {hourWord(hover.h)}–{hourWord((hover.h + 1) % 24)}</span> · <span className="font-mono text-ink">{cell}</span> message{cell === 1 ? "" : "s"}</>
          : busiest && busiest.n > 0 ? <>Busiest: <span className="font-medium text-ink">{DAYS[busiest.d]} around {hourWord(busiest.h)}</span>. Times in {timezone.replace(/_/g, " ")}.</> : `No customer messages yet. Times in ${timezone.replace(/_/g, " ")}.`}
      </p>
      <div className="overflow-x-auto">
        <div className="grid min-w-[560px] grid-cols-[2.5rem_repeat(24,minmax(0,1fr))] gap-[2px]" onMouseLeave={() => setHover(null)}>
          {heatmap.map((row, d) => (
            <div key={d} className="contents">
              <span className="pr-2 text-right text-[11px] leading-6 text-muted">{DAYS[d]}</span>
              {row.map((n, h) => (
                <button
                  key={h}
                  type="button"
                  aria-label={`${DAYS[d]} ${hourWord(h)}: ${n} messages`}
                  onMouseEnter={() => setHover({ d, h })}
                  onFocus={() => setHover({ d, h })}
                  className="h-6 rounded-[4px] ring-inset hover:ring-2 hover:ring-ink focus-visible:ring-2 focus-visible:ring-ink"
                  style={{ background: n ? `color-mix(in oklab, var(--series-1) ${Math.round(18 + (n / max) * 82)}%, var(--surface))` : "var(--raised)" }}
                />
              ))}
            </div>
          ))}
          <span />
          {Array.from({ length: 24 }, (_, h) => <span key={h} className="font-mono text-[10px] text-muted">{h % 6 === 0 ? hourWord(h) : ""}</span>)}
        </div>
      </div>
      <div className="flex items-center gap-2 text-[11px] text-muted">
        Fewer
        {[18, 45, 72, 100].map((p) => <span key={p} className="size-3 rounded-[3px]" style={{ background: `color-mix(in oklab, var(--series-1) ${p}%, var(--surface))` }} />)}
        More
      </div>
    </div>
  );
}
