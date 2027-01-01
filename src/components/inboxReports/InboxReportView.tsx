"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatGrid, type Stat } from "@/components/ui/StatGrid";
import { INBOX_HREF } from "@/data/conversations";
import { useAsync } from "@/hooks/useAsync";
import { duration } from "@/lib/team/normalize";
import { fetchInboxReport } from "@/services/team";
import type { InboxReport } from "@/types/team";
import { DailyChart } from "./DailyChart";
import { Heatmap } from "./Heatmap";
import { ChannelTable, PeopleTable } from "./ReportTables";

const RANGES = [{ value: "7", label: "7 days" }, { value: "30", label: "30 days" }, { value: "90", label: "90 days" }];

function statsOf(r: InboxReport): Stat[] {
  const t = r.totals;
  const change = t.previous ? ((t.conversations - t.previous) / t.previous) * 100 : null;
  return [
    { label: "Conversations", value: t.conversations.toLocaleString(), note: `vs ${t.previous.toLocaleString()} the ${r.days} days before`, change },
    { label: "Resolved by the agent", value: t.aiShare === null ? "" : `${t.aiShare}%`, note: `${t.aiResolved} by the agent · ${t.personResolved} by a person` },
    { label: "First answer", value: duration(t.firstResponse.median), note: t.firstResponse.n ? `median · average ${duration(t.firstResponse.avg)}` : "nothing answered yet" },
    { label: "Person after a handover", value: duration(t.personAfterHandoff.median), note: `${t.handedOver} handed over · ${t.unassignedHuman} with nobody on it now` },
  ];
}

function Section({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section className="grid content-start gap-4 rounded-[14px] border border-line bg-surface p-5">
      <div className="grid gap-0.5">
        <h3 className="text-sm font-medium text-ink">{title}</h3>
        <p className="text-xs text-muted">{note}</p>
      </div>
      {children}
    </section>
  );
}

/** Records › Inbox › Reports: how the agent and the team are doing with customers. */
export function InboxReportView() {
  const [days, setDays] = useState("30");
  const report = useAsync(() => fetchInboxReport(Number(days)), [days], "Could not load the report");
  const r = report.data;

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-start gap-2">
          <Link href={INBOX_HREF} aria-label="Back to the inbox" className="mt-0.5 grid size-8 place-items-center rounded-lg text-muted hover:bg-raised hover:text-ink"><ArrowLeft className="size-4" /></Link>
          <div className="grid gap-1">
            <h2 className="font-sans text-lg font-medium tracking-normal text-ink">Inbox reports</h2>
            <p className="max-w-[72ch] text-sm text-muted">How many customers wrote, how many the agent resolved on its own, how fast they were answered and who on your team handled the rest.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <SegmentedControl label="Period" value={days} onChange={setDays} options={RANGES} />
          <IconButton label="Refresh" onClick={() => report.reload()}><RefreshCw className={report.refreshing ? "size-4 animate-spin" : "size-4"} /></IconButton>
        </div>
      </div>

      {report.status === "error" && !r && <p className="rounded-xl bg-bad-soft p-4 text-sm text-bad">{report.error}</p>}
      <StatGrid stats={r ? statsOf(r) : report.status === "error" ? [] : null} />

      <Section title="Conversations each day" note="Who resolved them. A conversation a customer opened again counts once.">
        {r ? <DailyChart daily={r.daily} /> : <Skeleton className="h-64 rounded-xl" />}
      </Section>

      <div className="grid gap-5 min-[1800px]:grid-cols-2">
        <Section title="When customers write" note="Their messages by weekday and hour, so you know when to have someone on hand.">
          {r ? <Heatmap heatmap={r.heatmap} timezone={r.timezone} /> : <Skeleton className="h-52 rounded-xl" />}
        </Section>
        <Section title="By channel" note="Median time to the first answer, from the agent or a person.">
          {r ? <ChannelTable channels={r.channels} /> : <Skeleton className="h-52 rounded-xl" />}
        </Section>
      </div>

      <Section title="Your team" note="Replies they wrote in this period, and how fast they answered once given a conversation.">
        {r ? <PeopleTable people={r.people} /> : <Skeleton className="h-40 rounded-xl" />}
      </Section>
    </div>
  );
}
