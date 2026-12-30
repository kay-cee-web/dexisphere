"use client";

import { useState } from "react";
import Link from "next/link";
import { PhoneIncoming, PhoneOutgoing, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Modal } from "@/components/ui/Modal";
import { Pill } from "@/components/ui/Pill";
import { Skeleton } from "@/components/ui/Skeleton";
import { OUTCOME_LABELS, STATUS_LOOK } from "@/data/phone";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { formatDateTime } from "@/lib/format";
import { minutesOf, whoOf } from "@/lib/phone/normalize";
import { deleteCall, fetchCall } from "@/services/phone";
import { CallTranscript } from "./CallTranscript";
import { TextBackNote } from "./TextBackNote";

type Props = { callId: string; onChanged: () => void; onClose: () => void };

/** One call: the summary, what it was for, and everything said. */
export function CallModal({ callId, onChanged, onClose }: Props) {
  const call = useAsync(() => fetchCall(callId), [callId], "Could not load the call");
  const [confirm, setConfirm] = useState(false);
  const c = call.data;
  const status = c ? STATUS_LOOK[c.status] ?? { label: c.status, tone: "neutral" as const } : null;

  async function remove() {
    try {
      toast.success(await deleteCall(callId));
      onChanged();
      onClose();
      return true;
    } catch (err) {
      toast.error(extractApiError(err, "Could not delete the call"));
      return false;
    }
  }

  return (
    <Modal open onClose={onClose} size="lg" title={c ? whoOf(c) : "Call"} description={c ? `${c.direction === "in" ? "Called" : "Called by"} ${c.agentName || "your agent"} · ${formatDateTime(c.createdAt)}` : undefined}>
      {!c || !status ? (
        call.status === "error" ? <p className="text-sm text-bad">{call.error}</p> : <Skeleton className="h-72" />
      ) : (
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1">
              {c.direction === "in" ? <PhoneIncoming className="size-3.5" aria-hidden /> : <PhoneOutgoing className="size-3.5" aria-hidden />}
              <span className="font-mono">{c.phone}</span>
            </span>
            <Pill tone={status.tone} dot>{status.label}</Pill>
            {c.outcome && <Pill tone={c.booked ? "good" : "accent"}>{OUTCOME_LABELS[c.outcome] ?? c.outcome}</Pill>}
            {c.duration > 0 && <span className="font-mono">{minutesOf(c.duration)}</span>}
            {c.tokens > 0 && <span className="font-mono">{c.tokens.toLocaleString()} tokens</span>}
            {c.leadId && <Link href="/records/customers" className="text-accent hover:underline">Saved as a customer</Link>}
          </div>
          {c.summary && <p className="rounded-xl bg-accent-soft px-3.5 py-2.5 text-sm text-ink">{c.summary}</p>}
          {c.purpose && (
            <div className="grid gap-1">
              <p className="text-xs font-medium text-muted">What it was asked to do</p>
              <p className="text-sm text-ink">{c.purpose}</p>
            </div>
          )}
          {c.error && <p className="text-sm text-bad">{c.error}</p>}
          {c.textBack && <TextBackNote textBack={c.textBack} />}
          {c.transcript.length ? (
            <CallTranscript turns={c.transcript} agentName={c.agentName} />
          ) : (
            <p className="rounded-xl border border-dashed border-line p-4 text-center text-sm text-muted">Nothing was said on this call.</p>
          )}
          <div className="flex justify-end">
            <Button variant="ghost" size="sm" icon={<Trash2 className="size-3.5" />} onClick={() => setConfirm(true)}>Delete call</Button>
          </div>
        </div>
      )}
      {confirm && (
        <ConfirmModal
          title="Delete this call?"
          description="Its transcript and summary go. The customer it saved stays."
          confirmLabel="Delete"
          onConfirm={remove}
          onClose={() => setConfirm(false)}
        />
      )}
    </Modal>
  );
}
