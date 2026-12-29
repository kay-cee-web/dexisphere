import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toNumber, toText } from "@/lib/api/pick";
import { normalizeAccepts, normalizePassage, normalizeSource, normalizeUsage } from "@/lib/knowledge/normalize";
import type { KnowledgeBase, KnowledgeDetail, KnowledgePassage, KnowledgeSource } from "@/types/knowledge";

/**
 * An agent's knowledge base (backend 2026-12-29): the files, websites and text
 * it answers from. Adding answers 201 at once with the source `queued`; it is
 * read in the background and turns `ready` (or `failed`, with `error`).
 */
const base = (agentId: string) => `/agents/${encodeURIComponent(agentId)}/knowledge`;

type Added = { source: KnowledgeSource; message: string };

const added = (data: unknown, fallback: string): Added => {
  const body = assertEnvelope(data as Record<string, unknown>, fallback);
  return { source: normalizeSource(body.source), message: toText(body.message) || "Added." };
};

export async function fetchKnowledge(agentId: string): Promise<KnowledgeBase> {
  const { data } = await api.get(base(agentId));
  assertEnvelope(data, "Could not load what this agent knows");
  const sources = Array.isArray(data?.sources) ? data.sources.map(normalizeSource) : [];
  return { sources, usage: normalizeUsage(data?.usage), accepts: normalizeAccepts(data?.accepts) };
}

/** The multipart header is required: the client defaults to JSON, which would drop the file. */
export async function addKnowledgeFile(agentId: string, file: File): Promise<Added> {
  const form = new FormData();
  form.append("type", "file");
  form.append("file", file);
  const { data } = await api.post(base(agentId), form, { headers: { "Content-Type": "multipart/form-data" } });
  return added(data, `Could not add ${file.name}`);
}

export async function addKnowledgeUrl(agentId: string, url: string, wholeSite: boolean): Promise<Added> {
  const { data } = await api.post(base(agentId), { type: "url", url, whole_site: wholeSite });
  return added(data, "Could not add that website");
}

export async function addKnowledgeText(agentId: string, title: string, text: string): Promise<Added> {
  const { data } = await api.post(base(agentId), { type: "text", title, text });
  return added(data, "Could not add that text");
}

export async function fetchKnowledgeSource(agentId: string, sourceId: string): Promise<KnowledgeDetail> {
  const { data } = await api.get(`${base(agentId)}/${sourceId}`);
  assertEnvelope(data, "Could not open that source");
  const passages = Array.isArray(data?.passages) ? data.passages : [];
  return {
    source: normalizeSource(data?.source),
    pages: Array.isArray(data?.pages) ? data.pages.map(toText).filter(Boolean) : [],
    passages: passages.map((p: Record<string, unknown>) => ({ heading: toText(p.heading), page: toText(p.page) || null, text: toText(p.text) })),
  };
}

export async function refreshKnowledgeSource(agentId: string, sourceId: string): Promise<Added> {
  const { data } = await api.post(`${base(agentId)}/${sourceId}/refresh`);
  return added(data, "Could not read it again");
}

export async function removeKnowledgeSource(agentId: string, sourceId: string): Promise<string> {
  const { data } = await api.delete(`${base(agentId)}/${sourceId}`);
  assertEnvelope(data, "Could not remove it");
  return toText(data?.message) || "Removed.";
}

/** The passages the agent would find for a question; costs no tokens. */
export async function searchKnowledge(agentId: string, query: string): Promise<{ found: number; passages: KnowledgePassage[]; note: string }> {
  const { data } = await api.post(`${base(agentId)}/search`, { query });
  assertEnvelope(data, "Could not search what this agent knows");
  const passages = Array.isArray(data?.passages) ? data.passages.map(normalizePassage) : [];
  return { found: toNumber(data?.found), passages, note: [toText(data?.note), toText(data?.reading)].filter(Boolean).join(" ") };
}
