"use client";

import { useState } from "react";
import { Link2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { CopyField } from "@/components/ui/CopyField";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { Modal } from "@/components/ui/Modal";
import { ROLE_LABEL } from "@/data/workspaces";
import { extractApiError } from "@/lib/api/errors";
import { formatDate } from "@/lib/format";
import { deleteInvite } from "@/services/workspaceMembers";
import type { WorkspaceInvite } from "@/types/workspace";

type Props = { open: boolean; workspaceId: string; links: WorkspaceInvite[]; onClose: () => void; onCreateNew: () => void; onChanged: () => void };

/** The workspace's open invite links: copy one again, see its uses, or turn it off. */
export function ManageLinksModal({ open, workspaceId, links, onClose, onCreateNew, onChanged }: Props) {
  const [removing, setRemoving] = useState<string | null>(null);

  async function remove(link: WorkspaceInvite) {
    setRemoving(link.id);
    try {
      toast.success(await deleteInvite(workspaceId, link.id));
      onChanged();
    } catch (err) {
      toast.error(extractApiError(err, "Could not remove the link"));
    }
    setRemoving(null);
  }

  return (
    <Modal open={open} onClose={onClose} size="md" title="Invite links">
      <div className="grid gap-4">
        {links.length === 0 ? (
          <EmptyState icon={<Link2 />} title="No open links" description="Create one to let people join with their own account." />
        ) : (
          <ul className="grid gap-3">
            {links.map((link) => (
              <li key={link.id} className="grid gap-2 rounded-xl border border-line p-3">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium">{ROLE_LABEL[link.role]}</span>
                  <span className="font-mono text-xs text-muted">
                    {link.usesCount}/{link.maxUses ?? "∞"} used
                  </span>
                  <span className="text-xs text-muted">· until {formatDate(link.expiresAt)}</span>
                  <IconButton
                    label="Turn this link off"
                    className="ml-auto hover:text-bad"
                    disabled={removing === link.id}
                    onClick={() => void remove(link)}
                  >
                    <Trash2 />
                  </IconButton>
                </div>
                {link.url && <CopyField label="Link" value={link.url} />}
              </li>
            ))}
          </ul>
        )}
        <div className="flex justify-between gap-2">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button iconRight={<Plus className="size-4" />} onClick={onCreateNew}>
            New link
          </Button>
        </div>
      </div>
    </Modal>
  );
}
