import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import {
  normalizeInvite, normalizeMember, normalizePreview, normalizeSeats, normalizeWorkspace, toRole,
} from "@/lib/workspaces/normalize";
import type { InvitePreview, InviteRole, Workspace, WorkspaceInvite, WorkspaceMembers } from "@/types/workspace";

/** Members and invites of a workspace, and joining one (Ebunode's routes). */
const BASE = "/workspaces";

const list = (value: unknown) => (Array.isArray(value) ? value : []);
const said = (data: { message?: unknown } | undefined, fallback: string) => String(data?.message ?? fallback);

export async function fetchMembers(id: string): Promise<WorkspaceMembers> {
  const { data } = await api.get(`${BASE}/${id}/members`);
  assertEnvelope(data, "Could not load the members");
  return { role: toRole(data?.role), members: list(data?.members).map(normalizeMember), seats: normalizeSeats(data?.seats) };
}

export async function setMemberRole(id: string, memberId: string, role: InviteRole): Promise<string> {
  const { data } = await api.patch(`${BASE}/${id}/members/${memberId}/role`, { role });
  assertEnvelope(data, "Could not change that role");
  return said(data, "Role updated.");
}

export async function removeMember(id: string, memberId: string): Promise<string> {
  const { data } = await api.delete(`${BASE}/${id}/members/${memberId}`);
  assertEnvelope(data, "Could not remove that member");
  return said(data, "Member removed.");
}

/** Every invite, newest first, with its status (pending, accepted, expired, revoked). */
export async function fetchInvites(id: string): Promise<WorkspaceInvite[]> {
  const { data } = await api.get(`${BASE}/${id}/invites`);
  assertEnvelope(data, "Could not load the invites");
  return list(data?.invites).map(normalizeInvite);
}

/** Emails one person a link that opens only for their address. */
export async function inviteByEmail(id: string, email: string, role: InviteRole): Promise<string> {
  const { data } = await api.post(`${BASE}/${id}/invite/email`, { email: email.trim(), role });
  assertEnvelope(data, "Could not send the invite");
  return said(data, `Invite sent to ${email.trim()}.`);
}

/** A link for up to `maxUses` people; the API refuses more than the free seats. */
export async function createInviteLink(id: string, role: InviteRole, maxUses: number): Promise<WorkspaceInvite> {
  const { data } = await api.post(`${BASE}/${id}/invite/link`, { role, max_uses: maxUses });
  assertEnvelope(data, "Could not create the invite link");
  return normalizeInvite(data?.invite);
}

export async function deleteInvite(id: string, inviteId: string): Promise<string> {
  const { data } = await api.delete(`${BASE}/${id}/invites/${inviteId}`);
  assertEnvelope(data, "Could not remove the invite");
  return said(data, "Invite removed.");
}

/** Public: what an invite opens, read before signing in. */
export async function fetchInvite(token: string): Promise<InvitePreview> {
  const { data } = await api.get(`/invite/${encodeURIComponent(token)}`);
  assertEnvelope(data, "This invite link doesn't work");
  return normalizePreview(data);
}

/** Joins, and the workspace becomes the active one. */
export async function acceptInvite(token: string): Promise<{ workspace: Workspace; message: string }> {
  const { data } = await api.post(`/invite/${encodeURIComponent(token)}/accept`);
  assertEnvelope(data, "Could not join the workspace");
  return { workspace: normalizeWorkspace(data?.data), message: said(data, "You joined.") };
}
