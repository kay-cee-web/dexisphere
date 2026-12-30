import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toBool, toText } from "@/lib/api/pick";
import { normalizeConfig, normalizeMessage } from "@/lib/websiteChat/normalize";
import type { ChatMessage, ChatStatus, WidgetConfig } from "@/types/websiteChat";

/**
 * Website chat, the visitor's side: public routes, called from the widget
 * page this app serves inside the iframe on the owner's site. `origin` is
 * the site it runs on (read in the iframe), which the backend checks.
 */
const base = (key: string) => `/widget/${encodeURIComponent(key)}`;

type Turn = { messages: ChatMessage[]; status: ChatStatus; askContact: boolean };
const messagesOf = (value: unknown) => (Array.isArray(value) ? value.map(normalizeMessage) : []);
const statusOf = (value: unknown): ChatStatus => (["open", "waiting", "human", "closed"].includes(toText(value)) ? (toText(value) as ChatStatus) : "open");

export type WidgetError = { code: string; message: string };

export async function fetchWidgetConfig(key: string, origin: string, preview: boolean): Promise<WidgetConfig> {
  const { data } = await api.get(base(key), { params: { origin, preview: preview ? 1 : undefined } });
  assertEnvelope(data, "This chat is not available");
  return normalizeConfig(data?.widget);
}

export type StartInput = { origin: string; pageUrl: string; timezone: string; name?: string; email?: string; preview?: boolean };

export async function startWidgetChat(key: string, input: StartInput): Promise<{ chatId: string; token: string; messages: ChatMessage[] }> {
  const { data } = await api.post(`${base(key)}/chats`, {
    origin: input.origin, page_url: input.pageUrl, timezone: input.timezone,
    name: input.name || undefined, email: input.email || undefined, preview: input.preview || undefined,
  });
  assertEnvelope(data, "Could not start the chat");
  return { chatId: toText(data?.chat_id), token: toText(data?.token), messages: messagesOf(data?.messages) };
}

export async function pollWidgetChat(key: string, chatId: string, token: string, after: string): Promise<Turn & { hasContact: boolean }> {
  const { data } = await api.get(`${base(key)}/chats/${chatId}`, { params: { token, after: after || 0 } });
  assertEnvelope(data, "This chat has ended");
  return { messages: messagesOf(data?.messages), status: statusOf(data?.chat_status), askContact: false, hasContact: toBool(data?.has_contact, false) };
}

export async function sendWidgetMessage(key: string, chatId: string, token: string, text: string): Promise<Turn> {
  const { data } = await api.post(`${base(key)}/chats/${chatId}/messages`, { token, text });
  assertEnvelope(data, "Your message didn't go through");
  return { messages: messagesOf(data?.messages), status: statusOf(data?.chat_status), askContact: toBool(data?.ask_contact, false) };
}

export async function saveWidgetContact(key: string, chatId: string, token: string, contact: { name: string; email: string }): Promise<string> {
  const { data } = await api.post(`${base(key)}/chats/${chatId}/contact`, { token, ...contact });
  assertEnvelope(data, "Could not save your details");
  return toText(data?.message);
}

export async function askForPerson(key: string, chatId: string, token: string): Promise<{ message: string; hasContact: boolean }> {
  const { data } = await api.post(`${base(key)}/chats/${chatId}/human`, { token });
  assertEnvelope(data, "Could not reach the team");
  return { message: toText(data?.message), hasContact: toBool(data?.has_contact, false) };
}
