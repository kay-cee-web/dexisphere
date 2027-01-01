import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toNumber, toText } from "@/lib/api/pick";
import { normalizeChat, normalizeMessage, normalizeWebsiteChat, toWebsiteChatPayload } from "@/lib/websiteChat/normalize";
import { toMarks } from "@/lib/team/normalize";
import type { TeamMarks } from "@/types/conversations";
import type { ChatMessage, ChatStatus, VisitorChat, WebsiteChat, WebsiteChatInput } from "@/types/websiteChat";

/**
 * Website chat, the owner's side (backend 2026-12-30): an agent's settings
 * and embed code, and the visitor conversations it has had. A chat a person
 * answers stays quiet for the agent until it is handed back (`resume`).
 */
const settingsPath = (agentId: string) => `/agents/${encodeURIComponent(agentId)}/website-chat`;

/** `saved` is false until the owner has saved once; the form then shows the backend's defaults. */
export async function fetchWebsiteChat(agentId: string): Promise<{ chat: WebsiteChat; saved: boolean }> {
  const { data } = await api.get(settingsPath(agentId));
  assertEnvelope(data, "Could not load the website chat");
  return { chat: normalizeWebsiteChat(data?.widget, data?.defaults), saved: Boolean(data?.widget) };
}

export async function saveWebsiteChat(agentId: string, input: Partial<WebsiteChatInput>): Promise<{ chat: WebsiteChat; message: string }> {
  const { data } = await api.put(settingsPath(agentId), toWebsiteChatPayload(input));
  assertEnvelope(data, "Could not save the website chat");
  return { chat: normalizeWebsiteChat(data?.widget), message: toText(data?.message) || "Saved." };
}

export async function rotateWebsiteChatKey(agentId: string): Promise<{ chat: WebsiteChat; message: string }> {
  const { data } = await api.post(`${settingsPath(agentId)}/rotate-key`);
  assertEnvelope(data, "Could not make a new code");
  return { chat: normalizeWebsiteChat(data?.widget), message: toText(data?.message) };
}

export type ChatsPage = { chats: VisitorChat[]; waiting: number; total: number; page: number; lastPage: number };

export async function fetchChats(params: { status?: ChatStatus | ""; agentId?: string; page?: number } = {}): Promise<ChatsPage> {
  const query = { status: params.status || undefined, agent_id: params.agentId || undefined, page: params.page ?? 1, per_page: 50 };
  const { data } = await api.get("/widget-chats", { params: query });
  assertEnvelope(data, "Could not load website chats");
  return {
    chats: Array.isArray(data?.chats) ? data.chats.map(normalizeChat) : [],
    waiting: toNumber(data?.waiting),
    total: toNumber(data?.total),
    page: toNumber(data?.page) || 1,
    lastPage: toNumber(data?.last_page) || 1,
  };
}

/** `windowUntil`: WhatsApp only, until when a free reply can go (empty = shut, a template is needed). */
export async function fetchChat(chatId: string): Promise<{ chat: VisitorChat; messages: ChatMessage[]; windowUntil: string; team: TeamMarks }> {
  const { data } = await api.get(`/widget-chats/${encodeURIComponent(chatId)}`);
  assertEnvelope(data, "Could not open that chat");
  return {
    chat: normalizeChat(data?.chat),
    messages: Array.isArray(data?.messages) ? data.messages.map(normalizeMessage) : [],
    windowUntil: typeof data?.window_until === "string" ? data.window_until : "",
    team: toMarks(data?.team),
  };
}

/** `privately` on a comment: one private message about it instead of a reply under it. */
export async function replyToChat(chatId: string, text: string, privately = false): Promise<{ message: string; reply: ChatMessage }> {
  const { data } = await api.post(`/widget-chats/${encodeURIComponent(chatId)}/reply`, privately ? { text, private: true } : { text });
  assertEnvelope(data, "Could not send the reply");
  return { message: toText(data?.message), reply: normalizeMessage(data?.reply) };
}

export async function setChatState(chatId: string, action: "resume" | "close"): Promise<string> {
  const { data } = await api.post(`/widget-chats/${encodeURIComponent(chatId)}/${action}`);
  assertEnvelope(data, "Could not change the chat");
  return toText(data?.message);
}

export async function deleteChat(chatId: string): Promise<string> {
  const { data } = await api.delete(`/widget-chats/${encodeURIComponent(chatId)}`);
  assertEnvelope(data, "Could not delete the chat");
  return toText(data?.message) || "Deleted.";
}
