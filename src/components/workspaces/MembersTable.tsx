"use client";

import { useState } from "react";
import { Copy, UserMinus } from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Pill } from "@/components/ui/Pill";
import { RowMenu } from "@/components/ui/RowMenu";
import { Select } from "@/components/ui/Select";
import { INVITE_ROLES, ROLE_LABEL, roleWithArticle } from "@/data/workspaces";
import { useClipboard } from "@/hooks/useClipboard";
import { extractApiError } from "@/lib/api/errors";
import { formatDate, initialsOf } from "@/lib/format";
import { removeMember, setMemberRole } from "@/services/workspaceMembers";
import type { InviteRole, WorkspaceMember } from "@/types/workspace";

type Props = {
  workspaceId: string;
  rows: WorkspaceMember[] | null;
  /** The signed-in person, marked "(you)" and never offered to themselves. */
  meId: string;
  canManage: boolean;
  onChanged: () => void;
};

function Person({ row, me }: { row: WorkspaceMember; me: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      {row.picture ? (
        // eslint-disable-next-line @next/next/no-img-element -- a hosted avatar of any size
        <img src={row.picture} alt="" className="size-9 shrink-0 rounded-full object-cover" />
      ) : (
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-ink">
          {initialsOf(row.name).slice(0, 2)}
        </span>
      )}
      <div className="grid min-w-0">
        <span className="truncate font-medium text-ink">
          {row.name}
          {me && <span className="text-muted"> (you)</span>}
        </span>
        <span className="truncate text-xs text-muted">{row.email}</span>
      </div>
    </div>
  );
}

/** Everyone in the workspace. Owners and admins change roles in place and remove people. */
export function MembersTable({ workspaceId, rows, meId, canManage, onChanged }: Props) {
  const [removing, setRemoving] = useState<WorkspaceMember | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const { copy } = useClipboard();

  async function changeRole(row: WorkspaceMember, role: InviteRole) {
    setSaving(row.id);
    try {
      await setMemberRole(workspaceId, row.id, role);
      toast.success(`${row.name} is now ${roleWithArticle(role)}.`);
      onChanged();
    } catch (err) {
      toast.error(extractApiError(err, "Could not change that role"));
    }
    setSaving(null);
  }

  async function confirmRemove() {
    if (!removing) return false;
    try {
      toast.success(await removeMember(workspaceId, removing.id));
      onChanged();
      return true;
    } catch (err) {
      toast.error(extractApiError(err, "Could not remove that member"));
      return false;
    }
  }

  const editable = (row: WorkspaceMember) => canManage && row.role !== "owner" && row.userId !== meId;

  const columns: Column<WorkspaceMember>[] = [
    { key: "name", header: "Member", cell: (row) => <Person row={row} me={row.userId === meId} /> },
    {
      key: "role",
      header: "Role",
      className: "w-40",
      cell: (row) =>
        editable(row) ? (
          <Select
            size="sm"
            aria-label={`Role for ${row.name}`}
            value={row.role}
            disabled={saving === row.id}
            onChange={(event) => void changeRole(row, event.target.value as InviteRole)}
          >
            {INVITE_ROLES.map((role) => (
              <option key={role} value={role}>
                {ROLE_LABEL[role]}
              </option>
            ))}
          </Select>
        ) : (
          <Pill tone={row.role === "owner" ? "accent" : "neutral"}>{ROLE_LABEL[row.role]}</Pill>
        ),
    },
    { key: "joined", header: "Joined", className: "hidden w-36 sm:table-cell", cell: (row) => <span className="text-muted">{formatDate(row.joinedAt)}</span> },
    {
      key: "action",
      header: "Actions",
      hideHeader: true,
      className: "w-14",
      cell: (row) => (
        <RowMenu
          label={`More for ${row.name}`}
          items={[
            { label: "Copy email", icon: <Copy />, onSelect: () => void copy(row.email, "Email copied.") },
            ...(editable(row)
              ? [{ label: "Remove from workspace", icon: <UserMinus />, tone: "danger" as const, onSelect: () => setRemoving(row) }]
              : []),
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <DataTable label="Workspace members" columns={columns} rows={rows} rowKey={(row) => row.id} skeletonRows={2} />
      {removing && (
        <ConfirmModal
          title={`Remove ${removing.name}?`}
          description={`${removing.email} loses access to this workspace at once. Their own workspace isn't touched, and you can invite them again.`}
          confirmLabel="Remove member"
          onConfirm={confirmRemove}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  );
}
