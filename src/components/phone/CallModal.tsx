"use client";

import { Modal } from "@/components/ui/Modal";
import { formatDateTime } from "@/lib/format";
import { whoOf } from "@/lib/phone/normalize";
import { CallDetails, useCallRecord } from "./CallDetails";

type Props = { callId: string; onChanged: () => void; onClose: () => void };

/** One call in a dialog (Records › Calls). The inbox shows the same `CallDetails` in its reading pane. */
export function CallModal({ callId, onChanged, onClose }: Props) {
  const call = useCallRecord(callId);
  const c = call.data;

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={c ? whoOf(c) : "Call"}
      description={c ? `${c.direction === "in" ? "Called" : "Called by"} ${c.agentName || "your agent"} · ${formatDateTime(c.createdAt)}` : undefined}
    >
      <CallDetails callId={callId} call={call} onChanged={onChanged} onDeleted={onClose} />
    </Modal>
  );
}
