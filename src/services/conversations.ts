import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";
import { toHistory, toInboxPage } from "@/lib/conversations/normalize";
import { normalizeChat } from "@/lib/websiteChat/normalize";
import { INBOX_PAGE } from "@/data/conversations";
import type { CustomerHistory, InboxPage, InboxTab } from "@/types/conversations";
import type { VisitorChat } from "@/types/websiteChat";

/**
 * The inbox and customer history (backend 2026-12-31). A conversation itself
 * — website chat, text or WhatsApp — is read and answered on `/widget-chats/{id}`
 * (services/websiteChat.ts); calls on `/calls/{id}` (services/phone.ts).
 */

export type InboxQuery = { tab: InboxTab; q: string; before?: string | null; agentId?: string };

export async function fetchInbox({ tab, q, before, agentId }: InboxQuery): Promise<InboxPage> {
  const params = {
    channel: tab && tab !== "waiting" ? tab : undefined,
    state: tab === "waiting" ? "waiting" : undefined,
    q: q.trim() || undefined,
    before: before || undefined,
    agent_id: agentId || undefined,
    per_page: INBOX_PAGE,
  };
  const { data } = await api.get("/conversations", { params });
  assertEnvelope(data, "Could not load the inbox");
  return toInboxPage(data);
}

export async function fetchCustomerHistory(leadId: string): Promise<CustomerHistory> {
  const { data } = await api.get(`/leads/${encodeURIComponent(leadId)}/history`);
  assertEnvelope(data, "Could not load this customer");
  return toHistory(data);
}

/** A text or WhatsApp to a customer from one of the workspace's phone lines; it opens (or continues) their thread. */
export async function messageCustomer(
  leadId: string,
  input: { text: string; channel: "sms" | "whatsapp"; lineId?: string },
): Promise<{ message: string; chat: VisitorChat }> {
  const { data } = await api.post(`/leads/${encodeURIComponent(leadId)}/message`, {
    text: input.text,
    channel: input.channel,
    line_id: input.lineId ? Number(input.lineId) : undefined,
  });
  assertEnvelope(data, "Could not send it");
  return { message: toText(data?.message) || "Sent.", chat: normalizeChat(data?.chat) };
}
