export type KnowledgeType = "file" | "url" | "text";
export type KnowledgeStatus = "queued" | "reading" | "ready" | "failed";

/** One thing an agent learns from (`/agents/{id}/knowledge`). */
export type KnowledgeSource = {
  id: string;
  type: KnowledgeType;
  title: string;
  url: string | null;
  wholeSite: boolean;
  fileName: string | null;
  status: KnowledgeStatus;
  pages: number;
  passages: number;
  sizeBytes: number;
  size: string;
  error: string | null;
  canRefresh: boolean;
  readAt: string;
  createdAt: string;
};

/** Space used in this workspace; `limitMb` null = unlimited. */
export type KnowledgeUsage = { usedBytes: number; used: string; limitMb: number | null; unlimited: boolean; full: boolean };

export type KnowledgeAccepts = { fileTypes: string[]; maxFileMb: number; maxPages: number };

export type KnowledgeBase = { sources: KnowledgeSource[]; usage: KnowledgeUsage; accepts: KnowledgeAccepts };

export type KnowledgePassage = { source: string; page: string | null; text: string };

export type KnowledgeDetail = { source: KnowledgeSource; pages: string[]; passages: { heading: string; page: string | null; text: string }[] };
