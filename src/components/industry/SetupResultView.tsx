"use client";

import { AlertTriangle, CheckCircle2, PartyPopper } from "lucide-react";
import type { SetupResult } from "@/types/industry";

/** What one click did, part by part — and anything it couldn't do, with why. */
export function SetupResultView({ result }: { result: SetupResult }) {
  return (
    <div className="grid gap-5">
      <div className="grid justify-items-center gap-2 rounded-2xl bg-accent-soft px-6 py-6 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-surface text-accent shadow-float"><PartyPopper className="size-6" aria-hidden /></span>
        <p className="text-base font-semibold text-ink">{result.message}</p>
        <p className="max-w-[48ch] text-sm text-muted">{result.agentName} is ready to answer your customers. Try it in chat, or connect a phone number and your website next.</p>
      </div>
      <ul className="grid gap-2">
        {result.done.map((s) => (
          <li key={s.part} className="flex items-start gap-3 rounded-xl border border-line px-4 py-3">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-good" aria-hidden />
            <span className="grid gap-0.5"><span className="text-sm font-medium text-ink">{s.label}</span><span className="text-sm text-muted">{s.detail}</span></span>
          </li>
        ))}
        {result.skipped.map((s) => (
          <li key={`skip-${s.part}`} className="flex items-start gap-3 rounded-xl border border-warn/40 bg-warn-soft px-4 py-3">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
            <span className="grid gap-0.5"><span className="text-sm font-medium text-ink">{s.label} wasn&apos;t set up</span><span className="text-sm text-muted">{s.detail}</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
