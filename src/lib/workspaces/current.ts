import { toast } from "sonner";
import { onAuthEvent } from "@/lib/auth/events";
import { extractApiError } from "@/lib/api/errors";
import { fetchWorkspaces, switchWorkspace as switchOnServer } from "@/services/workspaces";
import type { Workspace, WorkspaceAllowance } from "@/types/workspace";

/**
 * The person's workspaces and which one is active. The server keeps the
 * active one (`POST /workspaces/{id}/switch` → `users.current_workspace_id`)
 * and runs every call inside it, so nothing is sent per request. An external
 * store, so the switcher, the token balance and the role checks agree.
 */
export type WorkspacesState = {
  status: "idle" | "loading" | "ready" | "error";
  list: Workspace[];
  canCreate: WorkspaceAllowance;
};

const IDLE: WorkspacesState = { status: "idle", list: [], canCreate: { used: 1, limit: 1 } };
let state: WorkspacesState = IDLE;
const listeners = new Set<() => void>();

function set(next: WorkspacesState) {
  state = next;
  listeners.forEach((listener) => listener());
}

export const readWorkspaces = () => state;
export const serverWorkspaces = () => IDLE;

export function subscribeToWorkspaces(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

export async function loadWorkspaces(force = false) {
  if (!force && (state.status === "loading" || state.status === "ready")) return;
  set({ ...state, status: "loading" });
  try {
    const { list, canCreate } = await fetchWorkspaces();
    set({ status: "ready", list, canCreate });
  } catch {
    set({ ...state, status: "error" });
  }
}

/** The open workspace: the one the server has as active, else the person's own. */
export const currentOf = (list: Workspace[]): Workspace | null =>
  list.find((w) => w.current) ?? list.find((w) => w.isPersonal) ?? list[0] ?? null;

/**
 * Opens another workspace: the server switches, then a full load, so every
 * store and cache (agents, setup, briefing, the bell) starts on the new data.
 */
export async function switchWorkspace(id: string, path = "/") {
  try {
    await switchOnServer(id);
    window.location.assign(path);
  } catch (err) {
    toast.error(extractApiError(err, "Could not switch workspace"));
  }
}

/** After leaving or deleting: the server already fell back to the person's own. */
export const reloadInto = (path = "/") => window.location.assign(path);

onAuthEvent("logout", () => set(IDLE));
