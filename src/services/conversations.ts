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

/** Tabs that filter by state rather than channel. */
const STATES: InboxTab[] = ["waiting", "mine", "unassigned"];

export async function fetchInbox({ tab, q, before, agentId }: InboxQuery): Promise<InboxPage> {
  const params = {
    channel: tab && !STATES.includes(tab) ? tab : undefined,
    state: STATES.includes(tab) ? tab : undefined,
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

/** `to` (their number) lets the server say whether WhatsApp's 24-hour window with them is open. */
export async function fetchReachOptions(to = ""): Promise<ReachOptions> {
  const { data } = await api.get("/conversations/reach", { params: { to: to.trim() || undefined } });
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
  /** WhatsApp after the 24-hour window: an approved template and its values. */
  templateId?: string;
  variables?: Record<string, string>;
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
    text: input.kind === "call" || input.templateId ? undefined : input.text?.trim(),
    template_id: input.kind === "whatsapp" && input.templateId ? Number(input.templateId) : undefined,
    variables: input.kind === "whatsapp" && input.templateId ? input.variables : undefined,
    subject: input.kind === "email" ? input.subject?.trim() : undefined,
    ...(input.kind === "email" && input.sender ? senderIds(input.sender) : {}),
  });
  assertEnvelope(data, "Could not do that");
  return { message: toText(data?.message) || "Done.", chatId: toText(data?.chat?.id), callId: toText(data?.call?.id) };
}
