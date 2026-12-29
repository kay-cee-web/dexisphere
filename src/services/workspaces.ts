import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { normalizeDeletionPreview, normalizeUsage, normalizeWorkspace } from "@/lib/workspaces/normalize";
import type { DeletionPreview, LimitKey, Workspace, WorkspaceAllowance, WorkspaceUsage } from "@/types/workspace";

/**
 * Workspaces and their limits (backend 2026-12-29, Ebunode's routes). These
 * are about the person, so the API never runs them inside a workspace: each
 * names the one it means. Members and invites are in `workspaceMembers.ts`.
 */
const BASE = "/workspaces";

const list = (value: unknown) => (Array.isArray(value) ? value : []);
const said = (data: { message?: unknown } | undefined, fallback: string) => String(data?.message ?? fallback);

export type WorkspaceList = { list: Workspace[]; canCreate: WorkspaceAllowance };

/** Every workspace the person can open, their own first, and how many more the plan allows. */
export async function fetchWorkspaces(): Promise<WorkspaceList> {
  const { data } = await api.get(BASE);
  assertEnvelope(data, "Could not load your workspaces");
  const allowance = data?.can_create ?? {};
  return {
    list: list(data?.workspaces).map(normalizeWorkspace),
    canCreate: { used: Number(allowance.used ?? 1), limit: allowance.limit == null ? null : Number(allowance.limit) },
  };
}

/** Creates it and makes it the active workspace. */
export async function createWorkspace(name: string, description: string): Promise<{ workspace: Workspace; message: string }> {
  const { data } = await api.post(BASE, { name, description: description || null });
  assertEnvelope(data, "Could not create the workspace");
  return { workspace: normalizeWorkspace(data?.workspace), message: said(data, "Workspace created.") };
}

/** One workspace and every one of its limits. */
export async function fetchWorkspace(id: string): Promise<{ workspace: Workspace; usage: WorkspaceUsage }> {
  const { data } = await api.get(`${BASE}/${id}`);
  assertEnvelope(data, "Could not load the workspace");
  return { workspace: normalizeWorkspace(data?.data), usage: normalizeUsage(data?.usage) };
}

export async function updateWorkspace(id: string, input: { name: string; description: string }): Promise<string> {
  const { data } = await api.put(`${BASE}/${id}`, { name: input.name, description: input.description || null });
  assertEnvelope(data, "Could not save the workspace");
  return said(data, "Workspace updated.");
}

/** Makes it the active workspace for this person, on the server. */
export async function switchWorkspace(id: string): Promise<void> {
  const { data } = await api.post(`${BASE}/${id}/switch`);
  assertEnvelope(data, "Could not switch workspace");
}

export async function fetchDeletionPreview(id: string): Promise<DeletionPreview> {
  const { data } = await api.get(`${BASE}/${id}/deletion-preview`);
  assertEnvelope(data, "Could not check what deleting would move");
  return normalizeDeletionPreview(data);
}

export async function deleteWorkspace(id: string): Promise<string> {
  const { data } = await api.delete(`${BASE}/${id}`);
  assertEnvelope(data, "Could not delete the workspace");
  return said(data, "Workspace deleted.");
}

export async function leaveWorkspace(id: string): Promise<string> {
  const { data } = await api.delete(`${BASE}/${id}/leave`);
  assertEnvelope(data, "Could not leave the workspace");
  return said(data, "You left the workspace.");
}

/** Moves part of a limit in from the main workspace; a negative amount gives it back. */
export async function moveAllocation(id: string, resource: LimitKey, amount: number): Promise<{ message: string; usage: WorkspaceUsage }> {
  const { data } = await api.put(`${BASE}/${id}/allocations`, { resource, amount });
  assertEnvelope(data, "Could not move this limit");
  return { message: said(data, "Moved."), usage: normalizeUsage(data?.usage) };
}
