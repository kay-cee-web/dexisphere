"use client";

import { useState } from "react";
import { BookOpen, Globe, Type } from "lucide-react";
import { useWorkspace } from "@/components/workspace/WorkspaceContext";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Skeleton } from "@/components/ui/Skeleton";
import { FILE_TYPES, MAX_FILE_MB, MAX_PAGES } from "@/data/knowledge";
import { useKnowledge } from "@/hooks/useKnowledge";
import type { KnowledgeSource } from "@/types/knowledge";
import { AddTextModal } from "./AddTextModal";
import { AddWebsiteModal } from "./AddWebsiteModal";
import { KnowledgeDropzone } from "./KnowledgeDropzone";
import { KnowledgeSpace } from "./KnowledgeSpace";
import { SourceModal } from "./SourceModal";
import { SourceRow } from "./SourceRow";
import { TryQuestion } from "./TryQuestion";

type Dialog = { kind: "url" | "text" } | { kind: "open" | "remove"; source: KnowledgeSource } | null;

/**
 * The agent's Knowledge tab: files, websites and text it answers from, in chat
 * and on every channel. Adding is instant; each source is read in the
 * background and the list follows it until it is ready.
 */
export function KnowledgeView() {
  const { agent } = useWorkspace();
  const kb = useKnowledge(agent.id);
  const [dialog, setDialog] = useState<Dialog>(null);
  const data = kb.base.data;
  const accepts = data?.accepts ?? { fileTypes: FILE_TYPES, maxFileMb: MAX_FILE_MB, maxPages: MAX_PAGES };
  const full = data?.usage.full ?? false;
  const close = () => setDialog(null);

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto grid w-full max-w-400 gap-6 px-4 pb-16 pt-8 sm:px-6 xl:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid gap-1.5">
            <h2 className="text-2xl font-semibold">Knowledge</h2>
            <p className="max-w-[62ch] text-sm text-muted">
              Files, websites and text {agent.name} answers from — in chat, on WhatsApp and Telegram, and in everything it runs on its own.
            </p>
          </div>
          <KnowledgeSpace usage={data?.usage ?? null} loading={kb.base.status === "loading"} />
        </div>

        <div className="grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <KnowledgeDropzone fileTypes={accepts.fileTypes} maxFileMb={accepts.maxFileMb} uploading={kb.uploading} disabled={full} onFiles={(f) => void kb.uploadFiles(f)} />
          <div className="grid gap-3">
            <AddCard Icon={Globe} title="Add a website" body={`A page, or the whole site (up to ${accepts.maxPages} pages).`} disabled={full} onClick={() => setDialog({ kind: "url" })} />
            <AddCard Icon={Type} title="Add text" body="FAQs, prices, policies — paste them in." disabled={full} onClick={() => setDialog({ kind: "text" })} />
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px] xl:items-start">
          <section className="grid gap-3" aria-labelledby="knowledge-sources">
            <h3 id="knowledge-sources" className="font-sans text-base font-semibold tracking-normal">
              What {agent.name} knows{data?.sources.length ? ` (${data.sources.length})` : ""}
            </h3>
            {kb.base.status === "loading" ? (
              <div className="grid gap-2">
                <Skeleton className="h-16 rounded-2xl" />
                <Skeleton className="h-16 rounded-2xl" />
              </div>
            ) : kb.base.status === "error" && !data ? (
              <p className="flex flex-wrap items-center gap-2 text-sm text-bad">
                {kb.base.error}
                <Button size="sm" variant="ghost" onClick={kb.base.reload}>Try again</Button>
              </p>
            ) : !data?.sources.length ? (
              <p className="flex items-center gap-2 rounded-2xl border border-dashed border-line px-4 py-6 text-sm text-muted">
                <BookOpen className="size-4 shrink-0" aria-hidden />
                Nothing yet. Add your price list, FAQs or website and {agent.name} will answer from them instead of guessing.
              </p>
            ) : (
              <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                {data.sources.map((s) => (
                  <SourceRow
                    key={s.id}
                    source={s}
                    busy={kb.busy === s.id}
                    onOpen={() => setDialog({ kind: "open", source: s })}
                    onRefresh={() => void kb.refresh(s.id)}
                    onRemove={() => setDialog({ kind: "remove", source: s })}
                  />
                ))}
              </ul>
            )}
          </section>
          <TryQuestion agentId={agent.id} agentName={agent.name} />
        </div>
      </div>

      {dialog?.kind === "url" && <AddWebsiteModal agentName={agent.name} maxPages={accepts.maxPages} onAdd={kb.addUrl} onClose={close} />}
      {dialog?.kind === "text" && <AddTextModal agentName={agent.name} onAdd={kb.addText} onClose={close} />}
      {dialog?.kind === "open" && <SourceModal agentId={agent.id} sourceId={dialog.source.id} title={dialog.source.title} onClose={close} />}
      {dialog?.kind === "remove" && (
        <ConfirmModal
          title={`Remove ${dialog.source.title}?`}
          description={`${agent.name} stops answering from it. Copies of this agent keep their own.`}
          confirmLabel="Remove"
          onConfirm={() => kb.remove(dialog.source.id)}
          onClose={close}
        />
      )}
    </div>
  );
}

type AddCardProps = { Icon: typeof Globe; title: string; body: string; disabled: boolean; onClick: () => void };

function AddCard({ Icon, title, body, disabled, onClick }: AddCardProps) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 text-left transition-colors enabled:hover:border-ink/20 enabled:hover:bg-raised/40 disabled:opacity-50">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="grid gap-0.5">
        <span className="font-medium text-ink">{title}</span>
        <span className="text-sm text-muted">{body}</span>
      </span>
    </button>
  );
}
