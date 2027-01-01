import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toBool, toNumber, toText } from "@/lib/api/pick";
import { listOf, rowOf } from "@/lib/conversations/rows";
import type { TelegramBot } from "@/types/tags";

/** The workspace's Telegram bots as a customer channel (backend 2027-01-01). */

const toBot = (raw: unknown): TelegramBot => {
  const r = rowOf(raw);
  return {
    id: toText(r.id), username: toText(r.username), name: toText(r.name), link: toText(r.link), agentId: toText(r.agent_id), agentName: toText(r.agent_name),
    isActive: toBool(r.is_active, true), answer: toBool(r.answer, true), canBook: toBool(r.can_book, true), error: toText(r.error), conversations: toNumber(r.conversations),
  };
};

export async function fetchTelegramBots(): Promise<TelegramBot[]> {
  const { data } = await api.get("/telegram/bots");
  assertEnvelope(data, "Could not load your Telegram bots");
  return listOf(data?.bots).map(toBot);
}

export async function connectTelegramBot(token: string, agentId: string): Promise<{ bot: TelegramBot; message: string }> {
  const { data } = await api.post("/telegram/bots", { token: token.trim(), agent_id: agentId ? Number(agentId) : undefined });
  assertEnvelope(data, "Could not connect the bot");
  return { bot: toBot(data?.bot), message: toText(data?.message) };
}

export async function updateTelegramBot(id: string, patch: { agentId?: string; answer?: boolean; canBook?: boolean }): Promise<TelegramBot> {
  const body: Record<string, unknown> = {};
  if (patch.agentId !== undefined) body.agent_id = patch.agentId ? Number(patch.agentId) : null;
  if (patch.answer !== undefined) body.answer = patch.answer;
  if (patch.canBook !== undefined) body.can_book = patch.canBook;
  const { data } = await api.put(`/telegram/bots/${encodeURIComponent(id)}`, body);
  assertEnvelope(data, "Could not save that");
  return toBot(data?.bot);
}

export async function reconnectTelegramBot(id: string): Promise<TelegramBot> {
  const { data } = await api.post(`/telegram/bots/${encodeURIComponent(id)}/reconnect`);
  assertEnvelope(data, "Could not connect it again");
  return toBot(data?.bot);
}

export async function disconnectTelegramBot(id: string): Promise<string> {
  const { data } = await api.delete(`/telegram/bots/${encodeURIComponent(id)}`);
  assertEnvelope(data, "Could not disconnect it");
  return toText(data?.message);
}
