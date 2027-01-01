"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Pill } from "@/components/ui/Pill";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { formatDateTime } from "@/lib/format";
import { cancelBroadcast, fetchBroadcast } from "@/services/broadcasts";
import { BROADCAST_STATUS as STATUS_LOOK } from "@/data/broadcasts";

type Props = { id: string; onChanged: () => void; onClose: () => void };

/** One broadcast: its message, how it went, and who it reached (the latest 200). */
export function BroadcastDetail({ id, onChanged, onClose }: Props) {
  const state = useAsync(() => fetchBroadcast(id), [id], "Could not load the broadcast");
  const b = state.data?.broadcast;

  const cancel = async () => {
    try {
      toast.success(await cancelBroadcast(id));
      onChanged();
      state.reload();
    } catch (err) {
      toast.error(extractApiError(err, "Could not cancel it"));
    }
  };

  return (
    <Modal open onClose={onClose} size="lg" title={b?.name || "Broadcast"} description={b ? `${STATUS_LOOK[b.status].label} · ${formatDateTime(b.finishedAt || b.sendAt)}` : undefined}
      footer={b && (b.status === "scheduled" || b.status === "sending") ? <Button type="button" variant="danger" size="sm" onClick={() => void cancel()}>Cancel broadcast</Button> : undefined}>
      {!state.data ? <Skeleton className="h-64 rounded-xl" /> : (
        <div className="grid gap-4">
          {b?.error && <p className="rounded-xl bg-bad-soft px-3 py-2.5 text-sm text-bad">{b.error}</p>}
          <div className="grid grid-cols-3 gap-2 text-center">
            {[["Sent", b!.stats.sent], ["Failed", b!.stats.failed], ["Left out", b!.skipped]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-raised/60 p-3 ring-1 ring-inset ring-line"><p className="font-mono text-lg font-semibold text-ink">{v}</p><p className="text-xs text-muted">{k}</p></div>
            ))}
          </div>
          {b?.subject && <p className="text-sm font-medium text-ink">{b.subject}</p>}
          {b?.body && <p className="whitespace-pre-wrap rounded-xl bg-raised/50 p-3 text-sm text-ink ring-1 ring-inset ring-line">{b.body}</p>}
          <ul className="max-h-72 divide-y divide-line overflow-y-auto rounded-xl border border-line">
            {state.data.recipients.map((r, i) => (
              <li key={`${r.to}-${i}`} className="flex items-center gap-3 px-3 py-2 text-sm">
                <span className="min-w-0 flex-1 truncate text-ink">{r.name || r.to}<span className="ml-2 font-mono text-xs text-muted">{r.name ? r.to : ""}</span></span>
                {r.error && <span className="max-w-[40%] truncate text-xs text-bad" title={r.error}>{r.error}</span>}
                <Pill tone={r.status === "sent" || r.status === "delivered" ? "good" : r.status === "failed" ? "bad" : "neutral"}>{r.status}</Pill>
              </li>
            ))}
            {!state.data.recipients.length && <li className="p-4 text-center text-sm text-muted">Nobody yet: it works out who gets it when it starts.</li>}
          </ul>
        </div>
      )}
    </Modal>
  );
}
