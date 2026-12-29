import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { normalizePrivacy } from "@/lib/workspaces/normalize";
import type { Privacy, PrivateItemType } from "@/types/workspace";

/**
 * "Who can see this" for an agent, sequence, newsletter or form: everyone in
 * the workspace, or only its maker and the teammates they pick (admins and
 * the owner included). Only the maker changes it.
 */
export async function fetchPrivacy(type: PrivateItemType, id: string): Promise<Privacy> {
  const { data } = await api.get(`/privacy/${type}/${id}`);
  assertEnvelope(data, "Could not load who can see this");
  return normalizePrivacy(data?.data);
}

export async function savePrivacy(type: PrivateItemType, id: string, input: { private: boolean; userIds: string[] }): Promise<{ privacy: Privacy; message: string }> {
  const { data } = await api.put(`/privacy/${type}/${id}`, { private: input.private, user_ids: input.userIds.map(Number) });
  assertEnvelope(data, "Could not save who can see this");
  return { privacy: normalizePrivacy(data?.data), message: String(data?.message ?? "Saved.") };
}
