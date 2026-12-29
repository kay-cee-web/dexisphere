import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import {
  normalizeInvite, normalizeMember, normalizePreview, normalizeSeats, normalizeWorkspace, toRole,
} from "@/lib/workspaces/normalize";
import type { InvitePreview, InviteRole, Workspace, WorkspaceInvite, WorkspaceMembers } from "@/types/workspace";

/**
 * Workspaces, members and invite links (backend 2026-12-29). These routes are
 * about the person, so the API never runs them inside a workspace: each one
 * names the workspace it means.
 */
const BASE = "/workspaces";

const list = (value: unknown) => (Array.isArray(value) ? value : []);

/** Every workspace the person can open, their own first. */
export async function fetchWorkspaces(): Promise<Workspace[]> {
  const { data } = await api.get(BASE);
  assertEnvelope(data, "Could not load your workspaces");
  return list(data?.workspaces).map(normalizeWorkspace);
}

export async function createWorkspace(name: string): Promise<{ workspace: Workspace; message: string }> {
  const { data } = await api.post(BASE, { name });
  assertEnvelope(data, "Could not create the workspace");
  return { workspace: normalizeWorkspace(data?.workspace), message: String(data?.message ?? "Workspace created.") };
}

export async function renameWorkspace(id: string, name: string): Promise<Workspace> {
  const { data } = await api.put(`${BASE}/${id}`, { name });
  assertEnvelope(data, "Could not rename the workspace");
  return normalizeWorkspace(data?.workspace);
}

export async function deleteWorkspace(id: string): Promise<string> {
  const { data } = await api.delete(`${BASE}/${id}`);
  assertEnvelope(data, "Could not delete the workspace");
  return String(data?.message ?? "Workspace deleted.");
}

export async function leaveWorkspace(id: string): Promise<string> {
  const { data } = await api.post(`${BASE}/${id}/leave`);
  assertEnvelope(data, "Could not leave the workspace");
  return String(data?.message ?? "You left the workspace.");
}

export async function fetchMembers(id: string): Promise<WorkspaceMembers> {
  const { data } = await api.get(`${BASE}/${id}/members`);
  assertEnvelope(data, "Could not load the members");
  return {
    role: toRole(data?.role),
    members: list(data?.members).map(normalizeMember),
    invites: list(data?.invites).map(normalizeInvite),
    seats: normalizeSeats(data?.seats),
  };
}

export async function setMemberRole(id: string, memberId: string, role: InviteRole): Promise<string> {
  const { data } = await api.put(`${BASE}/${id}/members/${memberId}`, { role });
  assertEnvelope(data, "Could not change that role");
  return String(data?.message ?? "Role updated.");
}

export async function removeMember(id: string, memberId: string): Promise<string> {
  const { data } = await api.delete(`${BASE}/${id}/members/${memberId}`);
  assertEnvelope(data, "Could not remove that member");
  return String(data?.message ?? "Member removed.");
}

/** A new link. Its `url` comes back on this answer only. */
export async function createInvite(id: string, role: InviteRole): Promise<WorkspaceInvite> {
  const { data } = await api.post(`${BASE}/${id}/invites`, { role });
  assertEnvelope(data, "Could not create the invite link");
  return normalizeInvite(data?.invite);
}

export async function revokeInvite(id: string, inviteId: string): Promise<string> {
  const { data } = await api.delete(`${BASE}/${id}/invites/${inviteId}`);
  assertEnvelope(data, "Could not turn that link off");
  return String(data?.message ?? "Invite link turned off.");
}

/** Public: what an invite link joins, read before signing in. */
export async function fetchInvite(token: string): Promise<InvitePreview> {
  const { data } = await api.get(`/invites/${encodeURIComponent(token)}`);
  assertEnvelope(data, "This invite link doesn't work");
  return normalizePreview(data);
}

export async function acceptInvite(token: string): Promise<{ workspace: Workspace; message: string }> {
  const { data } = await api.post(`/invites/${encodeURIComponent(token)}/accept`);
  assertEnvelope(data, "Could not join the workspace");
  return { workspace: normalizeWorkspace(data?.workspace), message: String(data?.message ?? "You joined.") };
}

