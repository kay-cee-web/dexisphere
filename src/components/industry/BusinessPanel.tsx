"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Pencil, Store } from "lucide-react";
import { PanelHeading, Rows } from "@/components/app/SettingsPanels";
import { SettingRow } from "@/components/settings/SettingsSection";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { buttonStyles } from "@/components/ui/button-styles";
import { INDUSTRY_ICONS } from "@/data/industries";
import { useAgents } from "@/hooks/useAgents";
import { useIndustries } from "@/hooks/useIndustries";
import { formatDateTime } from "@/lib/format";
import { BusinessSetupModal } from "./BusinessSetupModal";

/**
 * Settings › Your business: what kind of business this workspace is, what
 * it told its agent, and the one button that changes it (and sets
 * everything up again from the new answers).
 */
export function BusinessPanel() {
  const { state, error, current, industry } = useIndustries();
  const { agents } = useAgents();
  const [open, setOpen] = useState(false);
  const agent = current ? agents.find((a) => a.id === current.agentId) : undefined;
  const Icon = (industry && INDUSTRY_ICONS[industry.key]) || Store;

  return (
    <div className="grid gap-6">
      <PanelHeading title="Your business" description="What kind of business this workspace is. Your agent, phone, website chat and inbox use it to answer customers in your name." />

      {!state ? (
        error ? <p className="text-sm text-bad">{error}</p> : <Skeleton className="h-40 rounded-[14px]" />
      ) : !current || !industry ? (
        <div className="grid justify-items-center gap-3 rounded-[14px] border border-dashed border-line bg-surface px-6 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent"><Store className="size-6" aria-hidden /></span>
          <p className="text-base font-medium text-ink">Not set up yet</p>
          <p className="max-w-[52ch] text-sm text-muted">Pick your kind of business and answer a few questions. It takes about two minutes, and nothing is made up about your business.</p>
          <Button iconRight={<ArrowRight className="size-4" />} onClick={() => setOpen(true)}>Set up my business</Button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-4 rounded-[14px] border border-line bg-surface p-5">
            <span className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-ink [&_svg]:size-6"><Icon aria-hidden /></span>
            <div className="grid min-w-0 flex-1 gap-0.5">
              <p className="truncate text-base font-semibold text-ink">{current.name}</p>
              <p className="text-sm text-muted">{industry.label} · set up {current.appliedAt ? formatDateTime(current.appliedAt) : ""}</p>
            </div>
            <Button variant="secondary" iconRight={<Pencil className="size-3.5" />} onClick={() => setOpen(true)}>Change</Button>
          </div>

          <Rows>
            <SettingRow label="Works for this business" description={agent ? "Its brief and Knowledge carry your answers." : "That agent was removed. Change the setup to pick another."}>
              {agent && <Link href={`/agents/${agent.id}`} className={buttonStyles({ variant: "secondary", size: "sm" })}>{agent.name}<ArrowRight className="size-3.5" /></Link>}
            </SettingRow>
            {industry.questions.map((q) => (
              <SettingRow key={q.key} label={q.label} description={current.answers[q.key] ? <span className="whitespace-pre-line text-ink">{current.answers[q.key]}</span> : <span className="text-faint">Not given — your agent says it will check</span>} />
            ))}
          </Rows>
        </>
      )}
      {open && <BusinessSetupModal onClose={() => setOpen(false)} />}
    </div>
  );
}
