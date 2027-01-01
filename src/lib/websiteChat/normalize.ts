import { toBool, toNumber, toText, toUtcIso } from "@/lib/api/pick";
import { DEFAULT_COLOR } from "@/data/websiteChat";
import type { AskEmail, ChatChannel, ChatMessage, ChatRole, ChatStatus, DeliveryStatus, VisitorChat, WebsiteChat, WebsiteChatInput, WidgetConfig } from "@/types/websiteChat";

type Row = Record<string, unknown>;
const rowOf = (v: unknown): Row => (v && typeof v === "object" ? (v as Row) : {});
const oneOf = <T extends string>(value: unknown, list: readonly T[], fallback: T): T => list.find((x) => x === value) ?? fallback;
const hex = (v: unknown) => (/^#[0-9a-f]{6}$/i.test(toText(v)) ? toText(v) : DEFAULT_COLOR);

const ASK: AskEmail[] = ["none", "optional", "required"];
const STATUSES: ChatStatus[] = ["open", "waiting", "human", "closed"];
const ROLES: ChatRole[] = ["visitor", "agent", "owner"];
const CHANNELS: ChatChannel[] = ["web", "sms", "whatsapp", "messenger", "instagram", "telegram", "facebook_comment", "instagram_comment"];
const DELIVERY: DeliveryStatus[] = ["sent", "delivered", "read", "failed"];

export function normalizeWebsiteChat(raw: unknown, defaults?: unknown): WebsiteChat {
  const r = { ...rowOf(defaults), ...rowOf(raw) };
  return {
    id: toText(r.id),
    publicKey: toText(r.public_key),
    isActive: toBool(r.is_active, false),
    title: toText(r.title),
    greeting: toText(r.greeting),
    color: hex(r.color),
    position: oneOf(r.position, ["right", "left"] as const, "right"),
    askEmail: oneOf(r.ask_email, ASK, "optional"),
    launcherText: toText(r.launcher_text),
    allowedDomains: Array.isArray(r.allowed_domains) ? r.allowed_domains.map(toText).filter(Boolean) : [],
    dailyLimit: toNumber(r.daily_limit) || 300,
    canBook: toBool(r.can_book, true),
    repliesToday: toNumber(r.replies_today),
    embed: toText(r.embed),
    previewUrl: toText(r.preview_url),
    chats: toNumber(r.chats),
  };
}

export const toWebsiteChatPayload = (input: Partial<WebsiteChatInput>) => {
  const map: Record<keyof WebsiteChatInput, string> = {
    isActive: "is_active", title: "title", greeting: "greeting", color: "color", position: "position",
    askEmail: "ask_email", launcherText: "launcher_text", allowedDomains: "allowed_domains", dailyLimit: "daily_limit", canBook: "can_book",
  };
  return Object.fromEntries(Object.entries(input).map(([k, v]) => [map[k as keyof WebsiteChatInput], v]));
};

export function normalizeMessage(raw: unknown): ChatMessage {
  const r = rowOf(raw);
  return {
    id: toText(r.id),
    role: oneOf(r.role, ROLES, "agent"),
    text: toText(r.text),
    at: r.at ? toUtcIso(r.at) : "",
    status: oneOf(r.status, DELIVERY, ""),
    error: toText(r.error),
    visibility: oneOf(r.visibility, ["public", "private"] as const, ""),
    by: toText(r.by),
  };
}

export function normalizeChat(raw: unknown): VisitorChat {
  const r = rowOf(raw);
  const last = rowOf(r.last_message);
  return {
    id: toText(r.id),
    agentId: toText(r.agent_id),
    agentName: toText(r.agent_name),
    channel: oneOf(r.channel, CHANNELS, "web"),
    contact: toText(r.contact),
    lineNumber: toText(r.line_number),
    page: r.page ? { name: toText(rowOf(r.page).name), instagram: toText(rowOf(r.page).instagram) } : null,
    post: r.post ? { url: toText(rowOf(r.post).url), text: toText(rowOf(r.post).text) } : null,
    privateSent: toBool(r.private_sent, false),
    status: oneOf(r.status, STATUSES, "open"),
    visitorName: toText(r.visitor_name),
    visitorEmail: toText(r.visitor_email),
    visitorPhone: toText(r.visitor_phone),
    leadId: toText(r.lead_id) || null,
    site: toText(r.site),
    pageUrl: toText(r.page_url),
    handoffReason: toText(r.handoff_reason),
    messagesCount: toNumber(r.messages_count),
    tokensUsed: toNumber(r.tokens_used),
    lastMessage: r.last_message ? { role: oneOf(last.role, ROLES, "agent"), text: toText(last.text) } : null,
    unread: toBool(r.unread, false),
    lastMessageAt: r.last_message_at ? toUtcIso(r.last_message_at) : "",
    createdAt: r.created_at ? toUtcIso(r.created_at) : "",
  };
}

export function normalizeConfig(raw: unknown): WidgetConfig {
  const r = rowOf(raw);
  return {
    title: toText(r.title) || "Chat",
    greeting: toText(r.greeting),
    color: hex(r.color),
    position: oneOf(r.position, ["right", "left"] as const, "right"),
    askEmail: oneOf(r.ask_email, ASK, "optional"),
    launcherText: toText(r.launcher_text),
    initial: toText(r.initial) || "?",
  };
}

/** Who a chat is with, for lists and headings. */
export const visitorOf = (c: Pick<VisitorChat, "visitorName" | "visitorEmail" | "contact"> & { channel?: VisitorChat["channel"] }) =>
  c.visitorName || c.visitorEmail || (isPageChannel(c.channel) ? PAGE_STRANGER[c.channel as PageChannel] : c.channel === "telegram" ? "Telegram customer" : c.contact || "Visitor");

type PageChannel = "messenger" | "instagram" | "facebook_comment" | "instagram_comment";
const PAGE_STRANGER: Record<PageChannel, string> = {
  messenger: "Messenger customer", instagram: "Instagram customer", facebook_comment: "Someone on Facebook", instagram_comment: "Someone on Instagram",
};

/** A comment on one of the Page's posts. */
export const isCommentChannel = (channel?: string) => channel === "facebook_comment" || channel === "instagram_comment";

/** Anything through a Facebook Page: `contact` is then Meta's id for the person, never shown or dialled. */
export const isPageChannel = (channel?: string) => isMetaChannel(channel) || isCommentChannel(channel);

export const isMetaChannel = (channel?: string) => channel === "messenger" || channel === "instagram";

/** Channels where `contact` is the network's id for the person (a Facebook Page's, Telegram's), not a phone number. */
export const isIdChannel = (channel?: string) => isPageChannel(channel) || channel === "telegram";
