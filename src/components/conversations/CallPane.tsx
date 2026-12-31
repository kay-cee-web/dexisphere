"use client";

import type { ReactNode } from "react";
import { CallDetails, useCallRecord } from "@/components/phone/CallDetails";
import { formatDateTime } from "@/lib/format";
import { whoOf } from "@/lib/phone/normalize";
import { ChannelAvatar } from "./ChannelAvatar";

type Props = { callId: string; onChanged: () => void; onClosed: () => void; back?: ReactNode };

/** One call in the inbox's reading pane: the same details as Records › Calls. */
export function CallPane({ callId, onChanged, onClosed, back }: Props) {
  const call = useCallRecord(callId);
  const c = call.data;
  const name = c ? whoOf(c) : "Call";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-line px-5 py-4">
        {back}
        <ChannelAvatar name={name} channel="call" size="lg" />
        <div className="grid min-w-0 gap-1">
          <h2 className="truncate text-base font-semibold text-ink">{name}</h2>
          {c && (
            <p className="text-xs text-muted">
              {c.direction === "in" ? "Called" : "Called by"} {c.agentName || "your agent"} · {formatDateTime(c.createdAt)}
            </p>
          )}
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        <CallDetails callId={callId} call={call} onChanged={onChanged} onDeleted={onClosed} />
      </div>
    </div>
  );
}
