/**
 * The open workspace's id, kept in this browser. Its own file with no imports,
 * because the API client reads it and the workspaces store sits on top of that
 * client.
 */
const KEY = "workspace";

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export const getWorkspaceId = (): string | null => storage()?.getItem(KEY) || null;

export function setWorkspaceId(id: string | null) {
  if (id) storage()?.setItem(KEY, id);
  else storage()?.removeItem(KEY);
}
