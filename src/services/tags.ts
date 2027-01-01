import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toNumber, toText } from "@/lib/api/pick";
import { iso, listOf, rowOf } from "@/lib/conversations/rows";
import { TAG_COLORS } from "@/data/tags";
import type { Tag, TagColor } from "@/types/tags";

/** Customer tags (backend 2027-01-01). */

export const toTag = (raw: unknown): Tag => {
  const r = rowOf(raw);
  return { id: toText(r.id), name: toText(r.name), color: (TAG_COLORS.find((c) => c === r.color) ?? "slate") as TagColor, customers: r.customers == null ? null : toNumber(r.customers), listId: toText(r.list_id), createdAt: iso(r.created_at) };
};

export async function fetchTags(): Promise<Tag[]> {
  const { data } = await api.get("/tags");
  assertEnvelope(data, "Could not load tags");
  return listOf(data?.tags).map(toTag);
}

export async function createTag(name: string, color: TagColor): Promise<Tag> {
  const { data } = await api.post("/tags", { name: name.trim(), color });
  assertEnvelope(data, "Could not make the tag");
  return toTag(data?.tag);
}

export async function updateTag(id: string, patch: { name?: string; color?: TagColor }): Promise<Tag> {
  const { data } = await api.put(`/tags/${encodeURIComponent(id)}`, patch);
  assertEnvelope(data, "Could not save the tag");
  return toTag(data?.tag);
}

export async function deleteTag(id: string): Promise<void> {
  const { data } = await api.delete(`/tags/${encodeURIComponent(id)}`);
  assertEnvelope(data, "Could not delete the tag");
}

/** Sets a customer's tags to exactly these. */
export async function setCustomerTags(leadId: string, tagIds: string[]): Promise<Tag[]> {
  const { data } = await api.put(`/leads/${encodeURIComponent(leadId)}/tags`, { tag_ids: tagIds.map(Number) });
  assertEnvelope(data, "Could not save the tags");
  return listOf(data?.tags).map(toTag);
}
