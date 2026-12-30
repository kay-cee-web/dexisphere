"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Phone, PhoneIncoming, PhoneMissed, PhoneOutgoing } from "lucide-react";
import { CallModal } from "@/components/phone/CallModal";
import type { Column } from "@/components/ui/DataTable";
import { FilterChips } from "@/components/ui/FilterChips";
import { Pill } from "@/components/ui/Pill";
import { CALL_FILTERS, OUTCOME_LABELS, STATUS_LOOK, callHref, phoneSettingsHref, type CallFilter } from "@/data/phone";
import { useAsync } from "@/hooks/useAsync";
import { timeAgo } from "@/lib/format";
import { minutesOf, whoOf } from "@/lib/phone/normalize";
import { fetchCalls } from "@/services/phone";
import type { PhoneCall } from "@/types/phone";
import { Blank, TextCell } from "./cells";
import { RecordsSection } from "./RecordsSection";
import { RecordsView } from "./RecordsView";

const missed = (c: PhoneCall) => c.direction === "in" && c.duration === 0 && c.status !== "in_progress";

function DirectionIcon({ call }: { call: PhoneCall }) {
  const Icon = missed(call) ? PhoneMissed : call.direction === "in" ? PhoneIncoming : PhoneOutgoing;
  return <Icon className={missed(call) ? "size-4 shrink-0 text-bad" : "size-4 shrink-0 text-muted"} aria-label={missed(call) ? "Missed" : call.direction === "in" ? "Incoming" : "Outgoing"} />;
}

/**
 * Records › Calls: every phone call an agent answered or made, newest first.
 * A row opens the transcript (`?call=`, so a notification lands on it).
 */
export function CallsView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [filter, setFilter] = useState<CallFilter>("");
  const list = useAsync(() => fetchCalls(filter), [filter], "Could not load calls");
  const open = params.get("call");
  const rows = { ...list, data: list.data?.calls ?? null };
  const live = list.data?.live ?? 0;

  const columns: Column<PhoneCall>[] = [
    {
      key: "who",
      header: "Who",
      cell: (row) => (
        <div className="flex min-w-0 items-center gap-2.5">
          <DirectionIcon call={row} />
          <div className="grid min-w-0 gap-0.5">
            <span className="truncate font-medium text-ink">{whoOf(row)}</span>
            {row.summary ? <span className="line-clamp-1 text-xs text-muted">{row.summary}</span> : row.name && <span className="font-mono text-xs text-muted">{row.phone}</span>}
          </div>
        </div>
      ),
    },
    {
      key: "agent",
      header: "Agent",
      cell: (row) =>
        row.agentId ? (
          <Link href={phoneSettingsHref(row.agentId)} className="relative z-10 text-ink hover:text-accent hover:underline">{row.agentName || "Open agent"}</Link>
        ) : <Blank />,
    },
    {
      key: "outcome",
      header: "Outcome",
      cell: (row) => {
        const live = row.status === "in_progress" || row.status === "ringing";
        const look = STATUS_LOOK[row.status];
        if (live && look) return <Pill tone={look.tone} dot>{look.label}</Pill>;
        if (row.outcome) return <Pill tone={row.booked ? "good" : "neutral"}>{OUTCOME_LABELS[row.outcome] ?? row.outcome}</Pill>;
        return look ? <Pill tone={look.tone}>{look.label}</Pill> : <Blank />;
      },
    },
    { key: "length", header: "Length", cell: (row) => (row.duration ? <span className="font-mono text-sm text-ink">{minutesOf(row.duration)}</span> : <Blank />) },
    { key: "when", header: "When", cell: (row) => <TextCell value={timeAgo(row.createdAt) || "—"} muted /> },
  ];

  return (
    <div className="grid gap-10">
      <RecordsSection
        title="Calls"
        description={`Phone calls your agents answered and made, with what was said.${live ? ` ${live} on the line now.` : ""} Give an agent a number in its Settings › Phone.`}
      >
        <RecordsView
          noun="calls"
          rows={rows}
          columns={columns}
          rowKey={(row) => row.id}
          rowHref={(row) => callHref(row.id)}
          matches={(row, q) => [row.name, row.phone, row.agentName, row.summary].some((t) => t.toLowerCase().includes(q))}
          searchPlaceholder="Search by name, number, agent or summary"
          toolbar={<FilterChips label="Filter calls" value={filter} items={CALL_FILTERS} onChange={setFilter} variant="outline" />}
          empty={{
            icon: <Phone />,
            title: filter ? `No ${CALL_FILTERS.find((f) => f.value === filter)?.label.toLowerCase()} calls` : "No calls yet",
            description: "Give an agent one of your Twilio numbers in its Settings › Phone. Every call shows up here with a transcript.",
          }}
        />
      </RecordsSection>
      {open && <CallModal callId={open} onChanged={list.reload} onClose={() => router.replace(pathname, { scroll: false })} />}
    </div>
  );
}
