"use client";

import { useState } from "react";
import { Clock, X } from "lucide-react";
import { toast } from "sonner";
import { IconButton } from "@/components/ui/IconButton";
import { ROLE_LABEL } from "@/data/workspaces";
import { extractApiError } from "@/lib/api/errors";
import { formatDate } from "@/lib/format";
import { deleteInvite } from "@/services/workspaceMembers";
import type { WorkspaceInvite } from "@/types/workspace";

/** Email invites nobody has accepted yet; each holds a seat until it's accepted or cancelled. */
export function PendingInvites({ workspaceId, invites, canManage, onChanged }: { workspaceId: string; invites: WorkspaceInvite[]; canManage: boolean; onChanged: () => void }) {
  const [cancelling, setCancelling] = useState<string | null>(null);
  if (invites.length === 0) return null;

  async function cancel(invite: WorkspaceInvite) {
    setCancelling(invite.id);
    try {
      await deleteInvite(workspaceId, invite.id);
      toast.success(`Invite to ${invite.email} cancelled.`);
      onChanged();
    } catch (err) {
      toast.error(extractApiError(err, "Could not cancel the invite"));
    }
    setCancelling(null);
  }

  return (
    <section className="grid gap-2">
      <h3 className="text-sm font-semibold">Pending invites ({invites.length})</h3>
      <ul className="divide-y divide-line rounded-[14px] border border-line bg-surface">
        {invites.map((invite) => (
          <li key={invite.id} className="flex items-center gap-3 px-4 py-3 text-sm">
            <span className="grid min-w-0 flex-1">
              <span className="truncate text-ink">{invite.email}</span>
              <span className="flex items-center gap-1 text-xs text-muted">
                {ROLE_LABEL[invite.role]} · <Clock className="size-3" /> sent {formatDate(invite.createdAt)}
                {invite.invitedBy && ` by ${invite.invitedBy}`}
              </span>
            </span>
            {canManage && (
              <IconButton label={`Cancel the invite to ${invite.email}`} className="hover:text-bad" disabled={cancelling === invite.id} onClick={() => void cancel(invite)}>
                <X />
              </IconButton>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
