import type { InviteRole, WorkspaceRole } from "@/types/workspace";

export const ROLE_LABEL: Record<WorkspaceRole, string> = {
  owner: "Owner",
  admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
};

/** What each role can do, said the way the picker shows it. */
export const ROLE_HELP: Record<InviteRole, string> = {
  admin: "Works in it and manages members and invite links",
  editor: "Works with every agent, record and connection",
  viewer: "Sees everything, changes nothing",
};

/** "an admin", "an editor", "a viewer", "the owner". */
export const roleWithArticle = (role: WorkspaceRole) =>
  role === "owner" ? "the owner" : `${role === "viewer" ? "a" : "an"} ${ROLE_LABEL[role].toLowerCase()}`;

export const INVITE_ROLES: InviteRole[] = ["editor", "viewer", "admin"];

export const WORKSPACE_SETTINGS_HREF = "/settings?section=workspace";
export const MEMBERS_HREF = "/settings?section=members";
