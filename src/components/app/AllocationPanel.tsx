"use client";

import { useState } from "react";
import { CircleAlert, Info } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AllocationMover } from "@/components/workspaces/AllocationMover";
import { LimitTile } from "@/components/workspaces/LimitTile";
import { LIMITS } from "@/data/workspaces";
import { useAsync } from "@/hooks/useAsync";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { fetchWorkspace } from "@/services/workspaces";
import type { LimitKey } from "@/types/workspace";
import { PanelHeading } from "./SettingsPanels";

const never = () => new Promise<never>(() => {});

/**
 * Settings › Allocation (Ebunode's tab): the plan lives on the owner's main
 * workspace and every other one gets its limits moved in from there. The main
 * workspace and non-owners see usage only; on the owner's other workspaces the
 * picked limit can be moved in or given back.
 */
export function AllocationPanel() {
  const { current, list, reload: reloadList } = useWorkspaces();
  const main = list.find((w) => w.isPersonal && w.mine) ?? null;
  const canMove = Boolean(current && main && current.mine && !current.isPersonal);
  const id = current?.id ?? "";
  const here = useAsync(() => (id ? fetchWorkspace(id) : never()), [id], "Could not load this workspace's limits");
  const mainId = canMove && main ? main.id : "";
  const mainUsage = useAsync(() => (mainId ? fetchWorkspace(mainId) : Promise.resolve(null)), [mainId], "Could not load the main workspace");
  const [picked, setPicked] = useState<LimitKey>("tokens");
  const limits = here.data?.usage.limits ?? {};
  const title = LIMITS.find((l) => l.key === picked)?.title ?? "";

  function moved() {
    here.reload();
    mainUsage.reload();
    void reloadList();
  }

  return (
    <div className="grid gap-6">
      <PanelHeading
        title="Allocation"
        description={
          current?.isPersonal
            ? "This is your main workspace: it holds your plan. Open another workspace to move limits into it."
            : canMove
              ? `What ${current?.name} can use. Pick a limit to move part of it here from ${main?.name}, or give it back. Only the unused part moves.`
              : `What ${current?.name ?? "this workspace"} can use. Its owner moves limits in from their main workspace.`
        }
      />

      {here.status === "error" ? (
        <p role="alert" className="flex flex-wrap items-center gap-2 rounded-xl bg-bad-soft px-4 py-3 text-sm text-bad">
          <CircleAlert className="size-4" />
          {here.error}
          <Button variant="ghost" size="sm" className="ml-auto" loading={here.refreshing} onClick={here.reload}>
            Try again
          </Button>
        </p>
      ) : (
        <>
          {canMove && current && main && (
            <AllocationMover
              key={picked}
              workspaceId={current.id}
              workspaceName={current.name}
              mainName={main.name}
              resource={picked}
              title={title}
              here={limits[picked]}
              main={mainUsage.data?.usage.limits[picked]}
              onMoved={moved}
            />
          )}

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
            {LIMITS.map(({ key, title: name, Icon }) => (
              <LimitTile
                key={key}
                title={name}
                Icon={Icon}
                limit={limits[key]}
                loading={here.status === "loading"}
                selected={canMove && key === picked}
                onPick={canMove ? () => setPicked(key) : undefined}
              />
            ))}
          </div>

          {here.data && (
            <p className="flex items-center gap-2 text-xs text-muted">
              <Info className="size-3.5" />
              {here.data.usage.packageName ? `${here.data.usage.packageName} plan · ` : ""}
              {here.data.usage.workspaces.limit === null
                ? `${here.data.usage.workspaces.used} workspaces, unlimited on the plan`
                : `${here.data.usage.workspaces.used} of ${here.data.usage.workspaces.limit} workspaces on the plan`}
            </p>
          )}
        </>
      )}
    </div>
  );
}
