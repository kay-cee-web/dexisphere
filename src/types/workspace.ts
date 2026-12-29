/** Owner pays and can delete; admins manage people; editors work; viewers only look. */
export type WorkspaceRole = "owner" | "admin" | "editor" | "viewer";

/** A role someone can be invited as or moved to. The owner is fixed. */
export type InviteRole = Exclude<WorkspaceRole, "owner">;

export type Workspace = {
  id: string;
  name: string;
  /** The person's own workspace: always there, can't be deleted or left. */
  isPersonal: boolean;
  role: WorkspaceRole;
  /** The signed-in person owns it. */
  mine: boolean;
  owner: { id: string; name: string; email: string } | null;
  membersCount: number;
  /** The owner's token balance, which pays for every run in it. */
  tokens: number | null;
};

export type WorkspaceMember = {
  id: string;
  userId: string;
  name: string;
  email: string;
  picture: string | null;
  role: WorkspaceRole;
  joinedAt: string | null;
};

export type WorkspaceInvite = {
  id: string;
  role: InviteRole;
  /** Last four characters of the token, to tell links apart. */
  hint: string;
  uses: number;
  createdBy: string;
  expiresAt: string | null;
  /** Only on the answer that created it: the link is shown once. */
  url?: string;
};

/** Team seats on the owner's plan. `allowed: null` is unlimited. */
export type Seats = { allowed: number | null; used: number };

export type WorkspaceMembers = {
  role: WorkspaceRole;
  members: WorkspaceMember[];
  invites: WorkspaceInvite[];
  seats: Seats | null;
};

export type InvitePreview = {
  workspace: { id: string; name: string; membersCount: number };
  invitedBy: string;
  role: InviteRole;
  expiresAt: string | null;
};
