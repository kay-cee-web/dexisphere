import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { metaPagePayload, normalizeMetaPage, normalizeMetaPages } from "@/lib/metaPages/normalize";
import type { MetaPage, MetaPageInput, MetaPagesState } from "@/types/metaPages";

/**
 * Messenger and Instagram: the Facebook Pages the owner signed in with
 * (`/connectors/meta/redirect`, a popup), and which agent answers each.
 * Switching a Page on subscribes Dexisphere to it at Meta; its messages
 * then arrive in Records › Inbox like every other conversation.
 */
export async function fetchMetaPages(): Promise<MetaPagesState> {
  const { data } = await api.get("/meta/pages");
  assertEnvelope(data, "Could not load your Facebook Pages");
  return normalizeMetaPages(data);
}

export async function updateMetaPage(id: string, input: MetaPageInput): Promise<{ page: MetaPage; message: string }> {
  const { data } = await api.put(`/meta/pages/${id}`, metaPagePayload(input));
  assertEnvelope(data, "Could not save the Page");
  return { page: normalizeMetaPage((data as { page?: unknown }).page), message: String((data as { message?: string }).message ?? "Saved.") };
}

export async function removeMetaPage(id: string): Promise<string> {
  const { data } = await api.delete(`/meta/pages/${id}`);
  assertEnvelope(data, "Could not remove the Page");
  return String((data as { message?: string }).message ?? "Removed.");
}
