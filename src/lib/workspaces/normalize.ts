import { toNumber, toText } from "@/lib/api/pick";
import type {
  InvitePreview, InviteRole, Seats, Workspace, WorkspaceInvite, WorkspaceMember, WorkspaceRole,
} from "@/types/workspace";

type Row = Record<string, unknown>;

const ROLES: WorkspaceRole[] = ["owner", "admin", "editor", "viewer"];

export const toRole = (value: unknown): WorkspaceRole =>
  ROLES.includes(value as WorkspaceRole) ? (value as WorkspaceRole) : "viewer";

const toInviteRole = (value: unknown): InviteRole => {
  const role = toRole(value);
  return role === "owner" ? "admin" : role;
};

const orNull = (value: unknown) => (value == null || value === "" ? null : toText(value));

export function normalizeWorkspace(raw: unknown): Workspace {
  const r = (raw ?? {}) as Row;
  const owner = r.owner as Row | null | undefined;
  return {
    id: toText(r.id),
    name: toText(r.name) || "Workspace",
    isPersonal: Boolean(r.is_personal),
    role: toRole(r.role),
    mine: Boolean(r.mine),
    owner: owner ? { id: toText(owner.id), name: toText(owner.name), email: toText(owner.email) } : null,
    membersCount: toNumber(r.members_count),
    tokens: r.tokens == null ? null : toNumber(r.tokens),
  };
}

export function normalizeMember(raw: unknown): WorkspaceMember {
  const r = (raw ?? {}) as Row;
  return {
    id: toText(r.id),
    userId: toText(r.user_id),
    name: toText(r.name) || toText(r.email),
    email: toText(r.email),
    picture: orNull(r.picture),
    role: toRole(r.role),
    joinedAt: orNull(r.joined_at),
  };
}

export function normalizeInvite(raw: unknown): WorkspaceInvite {
  const r = (raw ?? {}) as Row;
  return {
    id: toText(r.id),
    role: toInviteRole(r.role),
    hint: toText(r.hint),
    uses: toNumber(r.uses),
    createdBy: toText(r.created_by),
    expiresAt: orNull(r.expires_at),
    url: typeof r.url === "string" ? r.url : undefined,
  };
}

export function normalizeSeats(raw: unknown): Seats | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Row;
  return { allowed: r.allowed == null ? null : toNumber(r.allowed), used: toNumber(r.used) };
}

export function normalizePreview(raw: unknown): InvitePreview {
  const r = (raw ?? {}) as Row;
  const ws = (r.workspace ?? {}) as Row;
  return {
    workspace: { id: toText(ws.id), name: toText(ws.name) || "a workspace", membersCount: toNumber(ws.members_count) },
    invitedBy: toText(r.invited_by),
    role: toInviteRole(r.role),
    expiresAt: orNull(r.expires_at),
  };
}
