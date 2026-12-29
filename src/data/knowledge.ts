import { FileText, Globe, Type, type LucideIcon } from "lucide-react";
import type { PillTone } from "@/components/ui/Pill";
import type { KnowledgeStatus, KnowledgeType } from "@/types/knowledge";

/** What the backend reads (its `accepts` overrides these once loaded). */
export const FILE_TYPES = ["pdf", "docx", "txt", "md", "csv", "html", "htm", "json"];
export const MAX_FILE_MB = 20;
export const MAX_PAGES = 25;
export const MAX_TEXT = 500_000;

/** How often the list is read again while something is still being read. */
export const READING_POLL_MS = 3000;

export const TYPE_LOOK: Record<KnowledgeType, { label: string; Icon: LucideIcon }> = {
  file: { label: "File", Icon: FileText },
  url: { label: "Website", Icon: Globe },
  text: { label: "Text", Icon: Type },
};

export const STATUS_LOOK: Record<KnowledgeStatus, { label: string; tone: PillTone }> = {
  queued: { label: "Waiting to read", tone: "neutral" },
  reading: { label: "Reading", tone: "accent" },
  ready: { label: "Ready", tone: "good" },
  failed: { label: "Couldn't read", tone: "bad" },
};

/** Questions the try box suggests before the user types one. */
export const TRY_EXAMPLES = ["What are your prices?", "What is the refund policy?", "When are you open?"];

export const knowledgeHref = (agentId: string) => `/agents/${encodeURIComponent(agentId)}/knowledge`;
