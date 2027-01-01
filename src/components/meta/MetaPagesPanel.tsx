"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import { PanelHeading } from "@/components/app/SettingsPanels";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMetaPages } from "@/hooks/useMetaPages";
import { MetaPageCard } from "./MetaPageCard";

const STEPS = [
  "Sign in with Facebook and tick the Pages (and their Instagram accounts) to bring in.",
  "Switch a Page on and pick the agent that answers it.",
  "Messages arrive in Records › Inbox. Reply there yourself any time — the agent steps back until you hand it over.",
];

/**
 * Settings › Messenger & Instagram: the Facebook Pages whose messages come
 * into the inbox, and which agent answers each one.
 */
export function MetaPagesPanel() {
  const meta = useMetaPages();
  const connect = (
    <Button iconRight={<Plus className="size-4" />} loading={meta.connecting} disabled={!meta.ready} onClick={meta.connect}>
      {meta.pages.length ? "Add another Page" : "Connect with Facebook"}
    </Button>
  );

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PanelHeading
          title="Messenger & Instagram"
          description="Messages and comments on your Facebook Page and Instagram account come into your inbox, and your agent answers them from your Knowledge — day and night."
        />
        {meta.pages.length > 0 && connect}
      </div>

      {meta.status === "ready" && !meta.ready && (
        <Alert tone="warn">Messenger and Instagram aren&apos;t switched on for this server yet. Your Pages can be connected once they are.</Alert>
      )}

      {meta.status === "loading" && <Skeleton className="h-64 rounded-[14px]" />}
      {meta.status === "error" && <p className="text-sm text-bad">{meta.error}</p>}

      {meta.status === "ready" && meta.pages.length === 0 && (
        <div className="grid gap-6 rounded-[14px] border border-line bg-surface p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-center">
          <div className="grid gap-4">
            <div className="flex items-center gap-2">
              {["facebook", "messenger", "instagram_dm"].map((logo) => (
                <span key={logo} className="grid size-11 place-items-center rounded-2xl bg-paper ring-1 ring-inset ring-line">
                  <Image src={`/logos/${logo}.svg`} alt="" width={24} height={24} />
                </span>
              ))}
            </div>
            <div className="grid gap-1">
              <p className="text-base font-semibold text-ink">Answer every DM and comment, even at 2 a.m.</p>
              <p className="max-w-[56ch] text-sm text-muted">Your agent replies in seconds, books appointments and saves each person as a customer — and hands over to you when they ask for a person.</p>
            </div>
            <ol className="grid gap-2">
              {STEPS.map((step, i) => (
                <li key={step} className="flex gap-3 text-sm text-ink">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft font-mono text-xs text-accent">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <div className="md:justify-self-end">{connect}</div>
        </div>
      )}

      {meta.pages.map((page) => (
        <MetaPageCard key={page.id} page={page} busy={meta.busy === page.id} onSave={meta.save} onRemove={meta.remove} onReconnect={meta.connect} />
      ))}

      {meta.pages.length > 0 && (
        <p className="text-xs text-muted">
          Messenger and Instagram take your agent&apos;s replies for 24 hours after a person&apos;s last message, and yours for 7 days. A Page can be answered in one workspace at a time.
        </p>
      )}
    </div>
  );
}
