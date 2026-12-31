import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";
import { senderIds } from "@/lib/campaigns/sender";
import { toHistory, toInboxPage } from "@/lib/conversations/normalize";
import { toReachOptions } from "@/lib/conversations/reach";
import { INBOX_PAGE } from "@/data/conversations";
import type { SenderValue } from "@/types/campaigns";
import type { CustomerHistory, InboxPage, InboxTab, ReachKind, ReachOptions } from "@/types/conversations";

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

export async function fetchReachOptions(): Promise<ReachOptions> {
  const { data } = await api.get("/conversations/reach");
  assertEnvelope(data, "Could not check what you can call, text or email from");
  return toReachOptions(data);
}

export type ReachInput = {
  kind: ReachKind;
  to: string;
  name?: string;
  leadId?: string;
  lineId?: string;
  purpose?: string;
  text?: string;
  subject?: string;
  sender?: SenderValue;
};

/** Reach anyone from the inbox. A call or a thread comes back so the inbox can open it. */
export async function reach(input: ReachInput): Promise<{ message: string; chatId: string; callId: string }> {
  const { data } = await api.post("/conversations/reach", {
    kind: input.kind,
    to: input.to.trim(),
    name: input.name?.trim() || undefined,
    lead_id: input.leadId ? Number(input.leadId) : undefined,
    line_id: input.lineId ? Number(input.lineId) : undefined,
    purpose: input.kind === "call" ? input.purpose?.trim() : undefined,
    text: input.kind === "call" ? undefined : input.text?.trim(),
    subject: input.kind === "email" ? input.subject?.trim() : undefined,
    ...(input.kind === "email" && input.sender ? senderIds(input.sender) : {}),
  });
  assertEnvelope(data, "Could not do that");
  return { message: toText(data?.message) || "Done.", chatId: toText(data?.chat?.id), callId: toText(data?.call?.id) };
}
