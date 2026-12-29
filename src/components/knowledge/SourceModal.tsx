"use client";

import { ExternalLink } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { countOf } from "@/lib/format";
import { fetchKnowledgeSource } from "@/services/knowledge";

type Props = { agentId: string; sourceId: string; title: string; onClose: () => void };

/** What was actually read from a source: its pages and the first passages, so the user can check it. */
export function SourceModal({ agentId, sourceId, title, onClose }: Props) {
  const detail = useAsync(() => fetchKnowledgeSource(agentId, sourceId), [agentId, sourceId], "Could not open that source");
  const d = detail.data;

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={title}
      description={d ? `${d.source.size} of text in ${countOf(d.source.passages, "passages")}. The first ones are below.` : "What was read from it."}
    >
      {detail.status === "loading" ? (
        <div className="grid gap-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : detail.status === "error" ? (
        <p className="text-sm text-bad">{detail.error}</p>
      ) : d ? (
        <div className="grid gap-5">
          {d.pages.length > 0 && (
            <section className="grid gap-2">
              <h3 className="font-sans text-sm font-semibold tracking-normal">{countOf(d.pages.length, "pages")} read</h3>
              <ul className="grid gap-1">
                {d.pages.map((page) => (
                  <li key={page}>
                    <a href={page} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-1.5 font-mono text-xs text-muted hover:text-ink">
                      <span className="truncate">{page.replace(/^https?:\/\//, "")}</span>
                      <ExternalLink className="size-3 shrink-0" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="grid gap-2">
            <h3 className="font-sans text-sm font-semibold tracking-normal">Passages</h3>
            <ol className="grid gap-2">
              {d.passages.map((p, i) => (
                <li key={i} className="rounded-xl border border-line bg-raised/40 p-3">
                  <p className="mb-1 text-xs font-medium text-muted">{p.heading}</p>
                  <p className="whitespace-pre-line text-sm text-ink">{p.text}{p.text.length >= 600 ? "…" : ""}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      ) : null}
    </Modal>
  );
}
