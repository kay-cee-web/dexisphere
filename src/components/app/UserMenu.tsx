"use client";

import { useState } from "react";
import { ChevronsUpDown, LogOut, Plus, Settings2 } from "lucide-react";
import { CreateWorkspaceModal } from "@/components/workspaces/CreateWorkspaceModal";
import { WorkspaceMark } from "@/components/workspaces/WorkspaceMark";
import { Menu, type MenuItem } from "@/components/ui/Menu";
import { ROLE_LABEL, WORKSPACE_SETTINGS_HREF } from "@/data/workspaces";
import { useAuth } from "@/hooks/useAuth";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { firstName } from "@/lib/format";
import { PLAN_HREF } from "@/lib/plans/plan";
import { switchWorkspace } from "@/lib/workspaces/current";
import type { Workspace } from "@/types/workspace";

const caption = (w: Workspace) =>
  w.isPersonal ? "Your own" : w.mine ? `Owner · ${w.membersCount} ${w.membersCount === 1 ? "member" : "members"}` : `${ROLE_LABEL[w.role]} · ${w.owner?.name || "shared"}`;

/** The workspace switcher at the top of the sidebar: every workspace, a new one, settings and Sign out. */
export function UserMenu({ placement = "bottom", onNavigate }: { placement?: "bottom" | "top"; onNavigate?: () => void }) {
  const { user, signOut } = useAuth();
  const { list, current, canAddWorkspace, canCreate } = useWorkspaces();
  const [creating, setCreating] = useState(false);
  if (!user) return null;

  const name = current?.name ?? `${firstName(user.name) || "Your"}'s workspace`;
  const items: MenuItem[] = [
    ...list.map<MenuItem>((w) => ({
      key: `ws-${w.id}`,
      label: w.name,
      description: caption(w),
      icon: <WorkspaceMark name={w.name} personal={w.isPersonal} className="size-6 rounded-md text-[11px]" />,
      checked: w.id === current?.id,
      onSelect: () => (w.id === current?.id ? undefined : void switchWorkspace(w.id)),
    })),
    {
      key: "new",
      label: "New workspace",
      icon: <Plus />,
      divider: list.length > 0,
      // Ebunode's rule: the plan sets how many workspaces an owner can have.
      description: canAddWorkspace ? undefined : `Your plan includes ${canCreate.limit} · upgrade for more`,
      href: canAddWorkspace ? undefined : PLAN_HREF,
      onSelect: canAddWorkspace ? () => setCreating(true) : onNavigate,
    },
    { key: "settings", label: "Workspace settings", icon: <Settings2 />, href: WORKSPACE_SETTINGS_HREF, onSelect: onNavigate },
    { key: "out", label: "Sign out", icon: <LogOut />, divider: true, onSelect: () => void signOut() },
  ];

  return (
    <>
      <Menu
        align="start"
        side={placement}
        className="w-full"
        listClassName="min-w-full max-w-72"
        scroll={list.length > 6}
        items={items}
        trigger={(props) => (
          <button
            type="button"
            {...props}
            title={current && !current.isPersonal ? `${name} · ${ROLE_LABEL[current.role]}` : user.email}
            className="flex w-full min-w-0 items-center gap-2.5 rounded-xl border border-line bg-surface p-2 text-left shadow-float transition-colors hover:bg-raised"
          >
            <WorkspaceMark name={name} personal={current?.isPersonal ?? true} />
            <span className="grid min-w-0 flex-1">
              <span className="truncate text-base font-medium">{name}</span>
              {current && !current.isPersonal && (
                <span className="truncate text-xs text-muted">{ROLE_LABEL[current.role]}</span>
              )}
            </span>
            <ChevronsUpDown className="size-4 shrink-0 text-muted" />
          </button>
        )}
      />
      <CreateWorkspaceModal open={creating} onClose={() => setCreating(false)} />
    </>
  );
}
