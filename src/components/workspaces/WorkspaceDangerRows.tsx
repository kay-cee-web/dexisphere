"use client";

import { useState } from "react";
import { LogOut, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SettingRow } from "@/components/settings/SettingsSection";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { extractApiError } from "@/lib/api/errors";
import { leaveTo } from "@/lib/workspaces/current";
import { deleteWorkspace, leaveWorkspace } from "@/services/workspaces";
import type { Workspace } from "@/types/workspace";

/** Leave (anyone but the owner) or delete (the owner, never their own workspace). */
export function WorkspaceDangerRows({ workspace }: { workspace: Workspace }) {
  const [asking, setAsking] = useState<"leave" | "delete" | null>(null);
  const canDelete = workspace.role === "owner" && !workspace.isPersonal;
  const canLeave = workspace.role !== "owner";
  if (!canDelete && !canLeave) return null;

  async function run() {
    try {
      const message = asking === "delete" ? await deleteWorkspace(workspace.id) : await leaveWorkspace(workspace.id);
      toast.success(message);
      leaveTo(null);
      return true;
    } catch (err) {
      toast.error(extractApiError(err, asking === "delete" ? "Could not delete the workspace" : "Could not leave the workspace"));
      return false;
    }
  }

  return (
    <>
      {canLeave && (
        <SettingRow label="Leave workspace" description="You lose access until someone invites you again.">
          <Button variant="secondary" size="sm" iconRight={<LogOut className="size-3.5" />} onClick={() => setAsking("leave")}>
            Leave
          </Button>
        </SettingRow>
      )}
      {canDelete && (
        <SettingRow label="Delete workspace" description="Everyone loses access and everything it runs on its own stops.">
          <Button variant="danger" size="sm" iconRight={<Trash2 className="size-3.5" />} onClick={() => setAsking("delete")}>
            Delete
          </Button>
        </SettingRow>
      )}
      {asking && (
        <ConfirmModal
          title={asking === "delete" ? `Delete ${workspace.name}?` : `Leave ${workspace.name}?`}
          description={
            asking === "delete"
              ? "Its members lose access, its invite links stop working and its routines and flows are switched off. You'll be taken to your own workspace."
              : "You'll be taken back to your own workspace. Nothing you made here is deleted."
          }
          confirmLabel={asking === "delete" ? "Delete workspace" : "Leave workspace"}
          onConfirm={run}
          onClose={() => setAsking(null)}
        />
      )}
    </>
  );
}
