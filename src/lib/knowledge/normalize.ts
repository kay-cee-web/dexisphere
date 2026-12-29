import { toBool, toNumber, toText, toUtcIso } from "@/lib/api/pick";
import { FILE_TYPES, MAX_FILE_MB, MAX_PAGES } from "@/data/knowledge";
import type { KnowledgeAccepts, KnowledgePassage, KnowledgeSource, KnowledgeStatus, KnowledgeType, KnowledgeUsage } from "@/types/knowledge";

type Row = Record<string, unknown>;
const rowOf = (value: unknown): Row => (value && typeof value === "object" ? (value as Row) : {});
const textOrNull = (value: unknown) => toText(value) || null;

const TYPES: KnowledgeType[] = ["file", "url", "text"];
const STATUSES: KnowledgeStatus[] = ["queued", "reading", "ready", "failed"];

export function normalizeSource(raw: unknown): KnowledgeSource {
  const r = rowOf(raw);
  const type = TYPES.find((t) => t === r.type) ?? "text";
  return {
    id: toText(r.id),
    type,
    title: toText(r.title) || "Untitled",
    url: textOrNull(r.url),
    wholeSite: toBool(r.whole_site, false),
    fileName: textOrNull(r.file_name),
    status: STATUSES.find((s) => s === r.status) ?? "queued",
    pages: toNumber(r.pages),
    passages: toNumber(r.passages),
    sizeBytes: toNumber(r.size_bytes),
    size: toText(r.size),
    error: textOrNull(r.error),
    canRefresh: toBool(r.can_refresh, type === "url"),
    readAt: r.read_at ? toUtcIso(r.read_at) : "",
    createdAt: r.created_at ? toUtcIso(r.created_at) : "",
  };
}

export function normalizeUsage(raw: unknown): KnowledgeUsage {
  const r = rowOf(raw);
  const limit = r.limit_mb === null || r.limit_mb === undefined ? null : toNumber(r.limit_mb);
  return {
    usedBytes: toNumber(r.used_bytes),
    used: toText(r.used) || "0 B",
    limitMb: limit,
    unlimited: toBool(r.unlimited, limit === null),
    full: toBool(r.full, false),
  };
}

export function normalizeAccepts(raw: unknown): KnowledgeAccepts {
  const r = rowOf(raw);
  const types = Array.isArray(r.file_types) ? r.file_types.map(toText).filter(Boolean) : [];
  return {
    fileTypes: types.length ? types : FILE_TYPES,
    maxFileMb: toNumber(r.max_file_mb) || MAX_FILE_MB,
    maxPages: toNumber(r.max_pages) || MAX_PAGES,
  };
}

export function normalizePassage(raw: unknown): KnowledgePassage {
  const r = rowOf(raw);
  return { source: toText(r.source), page: textOrNull(r.page), text: stripFence(toText(r.text)) };
}

/** Passages come fenced as untrusted text for the agent; people read them without the markers. */
export const stripFence = (text: string) =>
  text.replace(/<<<BEGIN_UNTRUSTED[^>]*>>>\s*/g, "").replace(/\s*<<<END_UNTRUSTED[^>]*>>>/g, "").trim();

/** Still being read: worth checking again shortly. */
export const isReading = (s: KnowledgeSource) => s.status === "queued" || s.status === "reading";
