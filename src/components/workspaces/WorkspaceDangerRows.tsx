"use client";

import { useState } from "react";
import { LogOut, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SettingRow } from "@/components/settings/SettingsSection";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { reloadInto } from "@/lib/workspaces/current";
import { deleteWorkspace, fetchDeletionPreview, leaveWorkspace } from "@/services/workspaces";
import type { Workspace } from "@/types/workspace";

/**
 * Leave (anyone but the owner) or delete (the owner, never the main one).
 * Deleting moves everything in it to the main workspace and gives its limits
 * back there, so the dialog reads the preview first and says how much moves.
 */
export function WorkspaceDangerRows({ workspace, mainName }: { workspace: Workspace; mainName: string }) {
  const [asking, setAsking] = useState<"leave" | "delete" | null>(null);
  const canDelete = workspace.role === "owner" && !workspace.isPersonal;
  const canLeave = workspace.role !== "owner";
  const preview = useAsync(
    () => (asking === "delete" ? fetchDeletionPreview(workspace.id) : Promise.resolve(null)),
    [asking, workspace.id],
    "Could not check what deleting would move",
  );
  if (!canDelete && !canLeave) return null;

  const moved = preview.data?.totalItems ?? 0;
  const destination = preview.data?.destination ?? mainName;

  async function run() {
    try {
      toast.success(asking === "delete" ? await deleteWorkspace(workspace.id) : await leaveWorkspace(workspace.id));
      reloadInto("/");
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
        <SettingRow label="Delete workspace" description={`Everything in it moves to ${mainName}, and its limits go back there.`}>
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
              ? preview.status === "loading"
                ? "Checking what it holds…"
                : `${moved > 0 ? `${moved.toLocaleString("en-US")} ${moved === 1 ? "item moves" : "items move"} to ${destination}. ` : ""}Its limits and unused tokens go back there too. Members lose access and its invite links stop working.`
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
