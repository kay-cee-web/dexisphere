"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  currentOf, loadWorkspaces, readWorkspaces, serverWorkspaces, subscribeToWorkspaces,
} from "@/lib/workspaces/current";
import { useAuth } from "@/hooks/useAuth";
import type { WorkspaceRole } from "@/types/workspace";

const RANK: Record<WorkspaceRole, number> = { viewer: 1, editor: 2, admin: 3, owner: 4 };

/** True when `role` is at least `needed`. */
export const atLeast = (role: WorkspaceRole, needed: WorkspaceRole) => RANK[role] >= RANK[needed];

/** The person's workspaces, the open one and what their role there lets them do. */
export function useWorkspaces() {
  const { user } = useAuth();
  const state = useSyncExternalStore(subscribeToWorkspaces, readWorkspaces, serverWorkspaces);

  useEffect(() => {
    if (user) void loadWorkspaces();
  }, [user]);

  const current = currentOf(state.list);
  // Until the list is read, act as the owner: the API is the one that refuses.
  const role: WorkspaceRole = current?.role ?? "owner";

  return {
    ...state,
    current,
    role,
    canEdit: atLeast(role, "editor"),
    canManage: atLeast(role, "admin"),
    /** The plan allows another workspace. */
    canAddWorkspace: state.canCreate.limit === null || state.canCreate.used < state.canCreate.limit,
    reload: () => loadWorkspaces(true),
  };
}
