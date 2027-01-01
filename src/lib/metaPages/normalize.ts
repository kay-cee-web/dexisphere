import { pickList, toBool, toNumber, toText } from "@/lib/api/pick";
import type { MetaComments, MetaPage, MetaPageInput, MetaPagesState } from "@/types/metaPages";

const rowOf = (raw: unknown): Record<string, unknown> => (raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {});

const DEFAULT_TEXT = "Hi {first_name}! Just sent you a message 📩";

function normalizeComments(raw: unknown): MetaComments {
  const c = rowOf(raw);
  const allowed = rowOf(c.allowed);
  return {
    on: toBool(c.on, false),
    mode: c.mode === "reply" ? "reply" : "dm",
    publicText: toText(c.public_text),
    defaultText: toText(c.default_text) || DEFAULT_TEXT,
    keywords: toText(c.keywords),
    allowed: { facebook: toBool(allowed.facebook, false), instagram: allowed.instagram == null ? null : toBool(allowed.instagram, false) },
    count: toNumber(c.count),
  };
}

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
    comments: normalizeComments(r.comments),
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
  commentsOn: "answer_comments", commentMode: "comment_mode", commentPublicText: "comment_public_text", commentKeywords: "comment_keywords",
};

export const metaPagePayload = (input: MetaPageInput) =>
  Object.fromEntries(Object.entries(input).map(([k, v]) => [FIELDS[k as keyof MetaPageInput], k === "agentId" ? (v ? Number(v) : null) : v]));

/** The Page as it will look once `input` is saved, shown before the server answers. */
export function applyInput(page: MetaPage, input: MetaPageInput): MetaPage {
  const { commentsOn, commentMode, commentPublicText, commentKeywords, ...flat } = input;
  const c = page.comments;
  return {
    ...page,
    ...flat,
    comments: {
      ...c,
      on: commentsOn ?? c.on,
      mode: commentMode ?? c.mode,
      publicText: commentPublicText ?? c.publicText,
      keywords: commentKeywords ?? c.keywords,
    },
  };
}
