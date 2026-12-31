import { pickList, toBool, toNumber, toText } from "@/lib/api/pick";
import type { MetaPage, MetaPageInput, MetaPagesState } from "@/types/metaPages";

const rowOf = (raw: unknown): Record<string, unknown> => (raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {});

export function normalizeMetaPage(raw: unknown): MetaPage {
  const r = rowOf(raw);
  const ig = r.instagram ? rowOf(r.instagram) : null;
  return {
    id: toText(r.id),
    pageId: toText(r.page_id),
    name: toText(r.name) || "Facebook Page",
    picture: toText(r.picture),
    instagram: ig ? { id: toText(ig.id), username: toText(ig.username), picture: toText(ig.picture) } : null,
    agentId: toText(r.agent_id) || null,
    agentName: toText(r.agent_name),
    isActive: toBool(r.is_active, false),
    answerMessenger: toBool(r.answer_messenger, true),
    answerInstagram: toBool(r.answer_instagram, true),
    canBook: toBool(r.can_book, true),
    error: toText(r.error),
    conversations: toNumber(r.conversations),
  };
}

export function normalizeMetaPages(raw: unknown): MetaPagesState {
  const r = rowOf(raw);
  return {
    ready: toBool(r.ready, false),
    connect: toText(r.connect) || "/connectors/meta/redirect",
    pages: pickList(r, "pages").map(normalizeMetaPage),
  };
}

const FIELDS: Record<keyof MetaPageInput, string> = {
  isActive: "is_active", agentId: "agent_id", answerMessenger: "answer_messenger", answerInstagram: "answer_instagram", canBook: "can_book",
};

export const metaPagePayload = (input: MetaPageInput) =>
  Object.fromEntries(Object.entries(input).map(([k, v]) => [FIELDS[k as keyof MetaPageInput], k === "agentId" ? (v ? Number(v) : null) : v]));
