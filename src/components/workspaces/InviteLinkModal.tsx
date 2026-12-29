"use client";

import { useState } from "react";
import { ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyField } from "@/components/ui/CopyField";
import { Modal } from "@/components/ui/Modal";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { extractApiError } from "@/lib/api/errors";
import { createInviteLink } from "@/services/workspaceMembers";
import type { InviteRole, WorkspaceInvite } from "@/types/workspace";
import { RolePicker } from "./RolePicker";

/** How many people a link can let in; the API refuses more than the free seats. */
const USES = ["1", "2", "5", "10", "25", "50"] as const;

type Props = { open: boolean; workspaceId: string; freeSeats: number | null; onClose: () => void; onCreated: () => void };

/** A link anyone can open to join, with their own Dexisphere account, up to the uses picked. */
export function InviteLinkModal({ open, workspaceId, freeSeats, onClose, onCreated }: Props) {
  const [role, setRole] = useState<InviteRole>("editor");
  const [uses, setUses] = useState<(typeof USES)[number]>("1");
  const [made, setMade] = useState<WorkspaceInvite | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const options = USES.filter((value) => freeSeats === null || Number(value) <= Math.max(freeSeats, 1));

  function close() {
    setMade(null);
    setError("");
    onClose();
  }

  async function create() {
    setCreating(true);
    setError("");
    try {
      setMade(await createInviteLink(workspaceId, role, Number(uses)));
      toast.success("Invite link created. It works for 7 days.");
      onCreated();
    } catch (err) {
      setError(extractApiError(err, "Could not create the invite link"));
    }
    setCreating(false);
  }

  return (
    <Modal open={open} onClose={close} size="sm" title={made ? "Invite link ready" : "Create invite link"}>
      {made?.url ? (
        <div className="grid gap-4">
          <CopyField label="Invite link" value={made.url} />
          <p className="text-xs text-muted">
            Lets in {made.maxUses === 1 ? "1 person" : `up to ${made.maxUses} people`} as {made.role}s, for 7 days. You can copy
            it again or turn it off from Manage links.
          </p>
          <div className="flex justify-end">
            <Button onClick={close}>Done</Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {error && <Alert>{error}</Alert>}
          <RolePicker value={role} onChange={setRole} />
          <div className="grid gap-1.5">
            <p className="text-sm font-medium text-ink">Uses</p>
            <SegmentedControl label="Uses" value={uses} onChange={setUses} options={options.map((value) => ({ value, label: value }))} className="w-full [&>button]:flex-1" />
            {freeSeats !== null && <p className="text-xs text-muted">{freeSeats} free {freeSeats === 1 ? "seat" : "seats"} in this workspace.</p>}
          </div>
          <p className="flex items-start gap-2 rounded-xl bg-warn-soft px-3 py-2.5 text-xs text-warn">
            <ShieldAlert className="mt-px size-3.5 shrink-0" />
            Anyone with the link can join. Share it only with people you trust.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" disabled={creating} onClick={close}>
              Cancel
            </Button>
            <Button loading={creating} onClick={() => void create()}>
              Create link
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
