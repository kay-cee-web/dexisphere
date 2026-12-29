"use client";

import { useState } from "react";
import { Link2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyField } from "@/components/ui/CopyField";
import { Select } from "@/components/ui/Select";
import { INVITE_ROLES, ROLE_HELP, ROLE_LABEL } from "@/data/workspaces";
import { extractApiError } from "@/lib/api/errors";
import { formatDate } from "@/lib/format";
import { createInvite, revokeInvite } from "@/services/workspaces";
import type { InviteRole, WorkspaceInvite } from "@/types/workspace";

type Props = { workspaceId: string; invites: WorkspaceInvite[]; full: boolean; onChanged: () => void };

/**
 * Invite links: pick a role, make a link, send it. Whoever opens it joins with
 * their own Dexisphere account. The link is shown once (only its hash is kept),
 * so the active ones below are told apart by their last four characters.
 */
export function InviteLinks({ workspaceId, invites, full, onChanged }: Props) {
  const [role, setRole] = useState<InviteRole>("editor");
  const [made, setMade] = useState<WorkspaceInvite | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function make() {
    setBusy("new");
    setError("");
    try {
      const invite = await createInvite(workspaceId, role);
      setMade(invite);
      toast.success("Invite link created. Copy it now: it's only shown once.");
      onChanged();
    } catch (err) {
      setError(extractApiError(err, "Could not create the invite link"));
    }
    setBusy(null);
  }

  async function revoke(invite: WorkspaceInvite) {
    setBusy(invite.id);
    try {
      toast.success(await revokeInvite(workspaceId, invite.id));
      if (made?.id === invite.id) setMade(null);
      onChanged();
    } catch (err) {
      toast.error(extractApiError(err, "Could not turn that link off"));
    }
    setBusy(null);
  }

  return (
    <section className="grid gap-4 rounded-[14px] border border-line bg-surface p-4 sm:p-5">
      <div className="grid gap-1">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <Link2 className="size-4 text-muted" />
          Invite with a link
        </h3>
        <p className="text-sm text-muted">
          Anyone with the link joins with their own Dexisphere account. Links work for 7 days.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <label className="grid min-w-52 flex-1 gap-1.5 text-sm">
          <span className="font-medium">They join as</span>
          <Select value={role} onChange={(event) => setRole(event.target.value as InviteRole)} disabled={full}>
            {INVITE_ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]} — {ROLE_HELP[r]}
              </option>
            ))}
          </Select>
        </label>
        <Button icon={<Plus className="size-4" />} loading={busy === "new"} disabled={full} onClick={() => void make()} className="h-10">
          Create link
        </Button>
      </div>

      {error && <Alert>{error}</Alert>}

      {made?.url && (
        <div className="grid gap-1.5">
          <CopyField label="Invite link" value={made.url} />
          <p className="text-xs text-muted">
            Joins as {ROLE_LABEL[made.role].toLowerCase()}. Copy it now: once you leave this page only its last
            four characters are shown.
          </p>
        </div>
      )}

      {invites.length > 0 && (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {invites.map((invite) => (
            <li key={invite.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5 text-sm">
              <span className="font-mono text-xs text-muted">…{invite.hint}</span>
              <span className="font-medium">{ROLE_LABEL[invite.role]}</span>
              <span className="text-muted">
                {invite.uses === 1 ? "Used once" : invite.uses ? `Used ${invite.uses} times` : "Not used yet"}
                {invite.expiresAt && ` · until ${formatDate(invite.expiresAt)}`}
                {invite.createdBy && ` · by ${invite.createdBy}`}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto"
                loading={busy === invite.id}
                onClick={() => void revoke(invite)}
              >
                Turn off
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
