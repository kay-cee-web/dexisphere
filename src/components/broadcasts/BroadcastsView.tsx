"use client";

import { useState } from "react";
import { Megaphone, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Column } from "@/components/ui/DataTable";
import { Pill } from "@/components/ui/Pill";
import { BROADCAST_CHANNEL, BROADCAST_STATUS } from "@/data/broadcasts";
import { CreatedCell, StackCell, TextCell } from "@/components/records/cells";
import { RecordsView } from "@/components/records/RecordsView";
import { useAsync } from "@/hooks/useAsync";
import { fetchBroadcasts } from "@/services/broadcasts";
import type { Broadcast } from "@/types/tags";
import { BroadcastComposer } from "./BroadcastComposer";
import { BroadcastDetail } from "./BroadcastDetail";

const STATUS_LOOK = BROADCAST_STATUS;
const CHANNEL = BROADCAST_CHANNEL;

/** Records › Campaigns › Broadcasts: one message to tags and lists, by text, WhatsApp or email. */
export function BroadcastsView() {
  const state = useAsync(fetchBroadcasts, [], "Could not load broadcasts");
  const [composing, setComposing] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const columns: Column<Broadcast>[] = [
    { key: "name", header: "Broadcast", cell: (b) => <StackCell primary={<button type="button" onClick={() => setOpen(b.id)} className="text-left hover:underline">{b.name}</button>} secondary={b.subject || b.body || "WhatsApp template"} /> },
    { key: "channel", header: "By", cell: (b) => <TextCell value={CHANNEL[b.channel]} /> },
    { key: "status", header: "Status", cell: (b) => <Pill tone={STATUS_LOOK[b.status].tone} dot>{STATUS_LOOK[b.status].label}</Pill> },
    { key: "reach", header: "Sent", numeric: true, cell: (b) => <TextCell value={b.status === "scheduled" ? "—" : `${b.stats.sent.toLocaleString()} of ${b.recipients.toLocaleString()}`} /> },
    { key: "failed", header: "Failed", numeric: true, wide: true, cell: (b) => <TextCell value={b.stats.failed ? String(b.stats.failed) : "—"} muted={!b.stats.failed} /> },
    { key: "when", header: "When", cell: (b) => <CreatedCell value={b.finishedAt || b.sendAt || b.createdAt || null} /> },
  ];

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <h2 className="font-sans text-lg font-medium tracking-normal text-ink">Broadcasts</h2>
          <p className="max-w-[72ch] text-sm text-muted">Send one message to everyone with a tag. Texts and WhatsApp messages land in each customer&apos;s inbox thread, so replies come back to you and your agents.</p>
        </div>
        <Button type="button" size="sm" iconRight={<Plus className="size-3.5" />} onClick={() => setComposing(true)} disabled={!state.data}>New broadcast</Button>
      </div>
      <RecordsView
        noun="broadcasts"
        rows={{ ...state, data: state.data ? state.data.broadcasts : null }}
        columns={columns}
        rowKey={(b) => b.id}
        matches={(b, q) => [b.name, b.body, b.subject].some((f) => f.toLowerCase().includes(q))}
        searchPlaceholder="Search broadcasts"
        empty={{ icon: <Megaphone />, title: "No broadcasts yet", description: "Tag your customers, then send them an offer, a reminder or news in one go." }}
      />
      {composing && state.data && <BroadcastComposer options={state.data} onClose={() => setComposing(false)} onSent={() => { setComposing(false); state.reload(); }} />}
      {open && <BroadcastDetail id={open} onClose={() => setOpen(null)} onChanged={state.reload} />}
    </div>
  );
}
