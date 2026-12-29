/** Owner pays and can delete; admins manage people; editors work; viewers only look. */
export type WorkspaceRole = "owner" | "admin" | "editor" | "viewer";

/** A role someone can be invited as or moved to. The owner is fixed. */
export type InviteRole = Exclude<WorkspaceRole, "owner">;

export type Workspace = {
  id: string;
  name: string;
  description: string;
  /** The owner's main workspace: it holds the plan, can't be deleted or left. */
  isPersonal: boolean;
  /** The workspace the server has as active for this person. */
  current: boolean;
  role: WorkspaceRole;
  /** The signed-in person owns it. */
  mine: boolean;
  ownerId: string;
  owner: { id: string; name: string; email: string } | null;
  membersCount: number;
  /** AI tokens left in this workspace. */
  tokens: number | null;
};

/** How many workspaces the plan allows the person to own. `limit: null` is unlimited. */
export type WorkspaceAllowance = { used: number; limit: number | null };

/** The movable limits, in the order they're shown. */
export type LimitKey = "tokens" | "emails" | "sms" | "funnels" | "leads" | "tasks" | "teams" | "knowledge";

export type UsageLimit = {
  /** Null for the main workspace's tokens, which are a running balance. */
  used: number | null;
  /** Null when unlimited, or for the main workspace's token balance. */
  limit: number | null;
  /** What's left to use or move; null when unlimited. */
  unused: number | null;
  unlimited: boolean;
  /** The AI token balance rather than a counter. */
  balance: boolean;
  label: string;
};

export type WorkspaceUsage = {
  isOriginal: boolean;
  packageName: string | null;
  workspaces: WorkspaceAllowance;
  limits: Partial<Record<LimitKey, UsageLimit>>;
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

/** Team seats in this workspace. `limit`/`free` null = unlimited. */
export type Seats = { used: number; limit: number | null; free: number | null };

export type WorkspaceMembers = { role: WorkspaceRole; members: WorkspaceMember[]; seats: Seats | null };

export type InviteStatus = "pending" | "accepted" | "expired" | "revoked";

export type WorkspaceInvite = {
  id: string;
  type: "email" | "link";
  email: string | null;
  role: InviteRole;
  url: string | null;
  maxUses: number | null;
  usesCount: number;
  status: InviteStatus;
  invitedBy: string;
  expiresAt: string | null;
  createdAt: string | null;
};

export type InvitePreview = {
  workspace: { id: string; name: string; membersCount: number };
  invitedBy: string;
  role: InviteRole;
  /** Email invites open only for this address. */
  email: string | null;
  expiresAt: string | null;
};

export type DeletionPreview = { totalItems: number; destination: string | null };

/** Items with a Private switch. */
export type PrivateItemType = "agent" | "sequence" | "newsletter" | "form";

export type Privacy = {
  private: boolean;
  people: { id: string; name: string; avatar: string | null }[];
  /** Only its maker changes who sees it. */
  canManage: boolean;
};
