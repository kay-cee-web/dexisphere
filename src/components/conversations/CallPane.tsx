"use client";

import type { ReactNode } from "react";
import { CallDetails, useCallRecord } from "@/components/phone/CallDetails";
import { formatDateTime } from "@/lib/format";
import { whoOf } from "@/lib/phone/normalize";
import { ChannelAvatar } from "./ChannelAvatar";
import { PaneSkeleton } from "./PaneSkeleton";
import { ReachActions } from "./reach/ReachActions";

type Props = { callId: string; onChanged: () => void; onClosed: () => void; onOpen?: (rowId: string) => void; back?: ReactNode };

/** One call in the inbox's reading pane: the same details as Records › Calls, with a way to call or message them back. */
export function CallPane({ callId, onChanged, onClosed, onOpen, back }: Props) {
  const call = useCallRecord(callId);
  const c = call.data;

  if (!c) {
    return call.status === "error" ? <p className="p-6 text-sm text-bad">{call.error}</p> : <PaneSkeleton kind="call" />;
  }

  const name = whoOf(c);
  const contact = { name: c.name, phone: c.phone, email: "", leadId: c.leadId };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
        {back}
        <ChannelAvatar name={name} channel="call" size="lg" />
        <div className="grid min-w-0 flex-1 gap-1">
          <h2 className="truncate text-base font-semibold text-ink">{name}</h2>
          <p className="text-xs text-muted">
            {c.direction === "in" ? "Called" : "Called by"} {c.agentName || "your agent"} · {formatDateTime(c.createdAt)}
          </p>
        </div>
        <ReachActions contact={contact} onOpened={onOpen} />
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        <CallDetails callId={callId} call={call} onChanged={onChanged} onDeleted={onClosed} />
      </div>
    </div>
  );
}
