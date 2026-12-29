import { fetchWorkspaces } from "@/services/workspaces";
import { onAuthEvent } from "@/lib/auth/events";
import { getWorkspaceId, setWorkspaceId } from "./id";
import type { Workspace } from "@/types/workspace";

/**
 * Which workspace this browser is working in, and the list of them. The id is
 * sent on every API call as `X-Workspace` (see `lib/api/client.ts`); the API
 * then reads and writes that workspace's data. An external store, so the
 * switcher, the token balance and the role checks agree without a provider.
 */
export type WorkspacesState = {
  status: "idle" | "loading" | "ready" | "error";
  list: Workspace[];
};

const IDLE: WorkspacesState = { status: "idle", list: [] };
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

/** Reads the list. A stored id that's no longer in it goes back to the person's own. */
export async function loadWorkspaces(force = false) {
  if (!force && (state.status === "loading" || state.status === "ready")) return;
  set({ ...state, status: "loading" });
  try {
    const list = await fetchWorkspaces();
    set({ status: "ready", list });
    const stored = getWorkspaceId();
    if (stored && list.length && !list.some((w) => w.id === stored)) leaveTo(null);
  } catch {
    set({ ...state, status: "error" });
  }
}

/** The open workspace: the stored one, else the person's own. */
export function currentOf(list: Workspace[]): Workspace | null {
  const stored = getWorkspaceId();
  return list.find((w) => w.id === stored) ?? list.find((w) => w.isPersonal) ?? list[0] ?? null;
}

/**
 * Opens another workspace. A full load, not a client navigation, so every store
 * and cache (agents, setup, briefing, the bell) starts again on the new data.
 */
export function switchWorkspace(id: string, path = "/") {
  setWorkspaceId(id);
  window.location.assign(path);
}

/** Drops back to the person's own workspace, e.g. after being removed. */
export function leaveTo(path: string | null) {
  setWorkspaceId(null);
  window.location.assign(path ?? "/");
}

/** Signing out forgets the workspace, so the next person starts in their own. */
export function resetWorkspaces() {
  setWorkspaceId(null);
  set(IDLE);
}

onAuthEvent("logout", resetWorkspaces);
