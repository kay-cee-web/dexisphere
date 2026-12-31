"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { INDUSTRY_ICONS } from "@/data/industries";
import { useIndustries } from "@/hooks/useIndustries";
import { readOpenSections, serverOpenSections, subscribeToSections, toggleSection } from "@/lib/ui/sections";
import { BusinessSetupModal } from "./BusinessSetupModal";

const HIDDEN = "home:business-setup-hidden";
const SHOWN = ["salon_spa", "clinic", "real_estate", "restaurant", "home_services", "legal", "fitness", "online_store"];

/**
 * Home's invitation to set the workspace up for its kind of business, until
 * it is. "Not now" hides it in this browser; Settings › Your business stays.
 */
export function BusinessSetupCard() {
  const { state, current } = useIndustries();
  const hidden = useSyncExternalStore(subscribeToSections, readOpenSections, serverOpenSections).has(HIDDEN);
  const [open, setOpen] = useState(false);

  if (!state || (current && !open) || (hidden && !open)) return null;

  return (
    <section className="relative isolate grid gap-5 overflow-hidden rounded-2xl border border-line bg-surface p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
      <div aria-hidden className="absolute inset-0 -z-10 bg-aurora opacity-25 blur-2xl dark:opacity-20" />
      <div className="grid gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-accent">Takes about two minutes</span>
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Set Dexisphere up for your business</h2>
        <p className="max-w-[64ch] text-sm leading-relaxed text-muted">
          Pick your kind of business and answer a few questions. Your agent learns your real prices, hours and policies, and your phone,
          website chat and inbox start answering customers in your name.
        </p>
        <ul className="mt-1 flex flex-wrap gap-2" aria-label="Some of the business types">
          {SHOWN.map((key) => {
            const Icon = INDUSTRY_ICONS[key];
            const label = state.industries.find((i) => i.key === key)?.label ?? key;
            return (
              <li key={key} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/80 px-2.5 py-1 text-xs text-muted">
                <Icon className="size-3.5" aria-hidden />{label}
              </li>
            );
          })}
          <li className="inline-flex items-center rounded-full px-1 py-1 text-xs text-faint">+ {Math.max(0, state.industries.length - SHOWN.length)} more</li>
        </ul>
      </div>
      <div className="flex items-center gap-2">
        <Button iconRight={<ArrowRight className="size-4" />} onClick={() => setOpen(true)}>Set up my business</Button>
        <Button variant="ghost" onClick={() => toggleSection(HIDDEN)}>Not now</Button>
      </div>
      <IconButton label="Hide" onClick={() => toggleSection(HIDDEN)} className="absolute right-2 top-2 lg:hidden"><X className="size-4" /></IconButton>
      {open && <BusinessSetupModal onClose={() => setOpen(false)} />}
    </section>
  );
}
