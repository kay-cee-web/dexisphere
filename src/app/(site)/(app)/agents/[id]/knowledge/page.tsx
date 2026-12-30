import type { Metadata } from "next";
import { KnowledgeView } from "@/components/knowledge/KnowledgeView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Knowledge",
  description: "Files, websites and text this agent answers from.",
});

export default function AgentKnowledgePage() {
  return <KnowledgeView />;
}
