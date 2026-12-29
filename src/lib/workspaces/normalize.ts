import { toNumber, toText } from "@/lib/api/pick";
import type {
  DeletionPreview, InvitePreview, InviteRole, InviteStatus, LimitKey, Privacy, Seats, UsageLimit, Workspace,
  WorkspaceInvite, WorkspaceMember, WorkspaceRole, WorkspaceUsage,
} from "@/types/workspace";

type Row = Record<string, unknown>;

const ROLES: WorkspaceRole[] = ["owner", "admin", "editor", "viewer"];
const STATUSES: InviteStatus[] = ["pending", "accepted", "expired", "revoked"];
export const LIMIT_KEYS: LimitKey[] = ["tokens", "emails", "sms", "funnels", "leads", "tasks", "teams", "knowledge"];

export const toRole = (value: unknown): WorkspaceRole =>
  ROLES.includes(value as WorkspaceRole) ? (value as WorkspaceRole) : "viewer";

const toInviteRole = (value: unknown): InviteRole => {
  const role = toRole(value);
  return role === "owner" ? "admin" : role;
};

const orNull = (value: unknown) => (value == null || value === "" ? null : toText(value));
const numOrNull = (value: unknown) => (value == null ? null : toNumber(value));
const rowOf = (raw: unknown) => (raw && typeof raw === "object" ? (raw as Row) : {});

export function normalizeWorkspace(raw: unknown): Workspace {
  const r = rowOf(raw);
  const owner = r.owner as Row | null | undefined;
  return {
    id: toText(r.id),
    name: toText(r.name) || "Workspace",
    description: toText(r.description),
    isPersonal: Boolean(r.is_personal ?? r.is_original),
    current: Boolean(r.current),
    role: toRole(r.role),
    mine: Boolean(r.mine),
    ownerId: toText(r.owner_id),
    owner: owner ? { id: toText(owner.id), name: toText(owner.name), email: toText(owner.email) } : null,
    membersCount: toNumber(r.members_count),
    tokens: numOrNull(r.tokens),
  };
}

function normalizeLimit(raw: unknown): UsageLimit {
  const r = rowOf(raw);
  return {
    used: numOrNull(r.used),
    limit: numOrNull(r.limit),
    unused: numOrNull(r.unused),
    unlimited: Boolean(r.unlimited),
    balance: Boolean(r.balance),
    label: toText(r.label),
  };
}

export function normalizeUsage(raw: unknown): WorkspaceUsage {
  const r = rowOf(raw);
  const limits = rowOf(r.limits);
  const allowance = rowOf(r.workspaces);
  const pkg = r.package as Row | null | undefined;
  return {
    isOriginal: Boolean(r.is_original),
    packageName: pkg ? orNull(pkg.name) : null,
    workspaces: { used: toNumber(allowance.used), limit: numOrNull(allowance.limit) },
    limits: Object.fromEntries(LIMIT_KEYS.filter((key) => limits[key]).map((key) => [key, normalizeLimit(limits[key])])),
  };
}

export function normalizeMember(raw: unknown): WorkspaceMember {
  const r = rowOf(raw);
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

export function normalizeSeats(raw: unknown): Seats | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Row;
  return { used: toNumber(r.used), limit: numOrNull(r.limit), free: numOrNull(r.free) };
}

export function normalizeInvite(raw: unknown): WorkspaceInvite {
  const r = rowOf(raw);
  const status = toText(r.status) as InviteStatus;
  return {
    id: toText(r.id),
    type: r.type === "email" ? "email" : "link",
    email: orNull(r.email),
    role: toInviteRole(r.role),
    url: orNull(r.url),
    maxUses: numOrNull(r.max_uses),
    usesCount: toNumber(r.uses_count),
    status: STATUSES.includes(status) ? status : "pending",
    invitedBy: toText(r.invited_by),
    expiresAt: orNull(r.expires_at),
    createdAt: orNull(r.created_at),
  };
}

export function normalizePreview(raw: unknown): InvitePreview {
  const r = rowOf(raw);
  const ws = rowOf(r.workspace);
  return {
    workspace: { id: toText(ws.id), name: toText(ws.name) || "a workspace", membersCount: toNumber(ws.members_count) },
    invitedBy: toText(rowOf(r.invited_by).name),
    role: toInviteRole(r.role),
    email: orNull(r.email),
    expiresAt: orNull(r.expires_at),
  };
}

export function normalizeDeletionPreview(raw: unknown): DeletionPreview {
  const r = rowOf(raw);
  return { totalItems: toNumber(r.total_items), destination: orNull(rowOf(r.destination).name) };
}

export function normalizePrivacy(raw: unknown): Privacy {
  const r = rowOf(raw);
  const people = Array.isArray(r.people) ? r.people : [];
  return {
    private: Boolean(r.private),
    people: people.map((p) => ({ id: toText(rowOf(p).id), name: toText(rowOf(p).name), avatar: orNull(rowOf(p).avatar) })),
    canManage: Boolean(r.can_manage),
  };
}
