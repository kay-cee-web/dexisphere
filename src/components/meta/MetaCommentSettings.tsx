"use client";

import Image from "next/image";
import { RefreshCw } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import type { MetaPage, MetaPageInput } from "@/types/metaPages";
import { CommentModeCards } from "./CommentModeCards";
import { CommentTextFields } from "./CommentTextFields";

type Props = { page: MetaPage; busy: boolean; onSave: (input: MetaPageInput) => void; onReconnect: () => void };

/**
 * Comments on the Page's posts (and its Instagram account's): on or off,
 * how the agent answers, the public line, and which comments it answers.
 * A Page signed in before comment replies existed asks to connect again.
 */
export function MetaCommentSettings({ page, busy, onSave, onReconnect }: Props) {
  const c = page.comments;
  const missing = !c.allowed.facebook || c.allowed.instagram === false;
  const where = page.instagram ? `Facebook and @${page.instagram.username}` : "Facebook";

  return (
    <section className="grid gap-4 px-5 py-5" aria-labelledby={`meta-comments-${page.id}`}>
      <div className="flex items-start gap-4">
        <div className="flex shrink-0 -space-x-1.5 pt-0.5" aria-hidden>
          <span className="grid size-8 place-items-center rounded-full bg-paper ring-2 ring-surface"><Image src="/logos/facebook.svg" alt="" width={16} height={16} /></span>
          {page.instagram && <span className="grid size-8 place-items-center rounded-full bg-paper ring-2 ring-surface"><Image src="/logos/instagram_dm.svg" alt="" width={16} height={16} /></span>}
        </div>
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h3 id={`meta-comments-${page.id}`} className="text-sm font-semibold text-ink">Answer comments on your posts</h3>
          <p className="text-sm text-muted">
            New comments on {where} posts get an answer in seconds — under the comment or in private.
            {c.count > 0 && ` ${c.count.toLocaleString()} answered so far.`}
          </p>
        </div>
        <Switch id={`meta-comments-on-${page.id}`} label="Answer comments" checked={c.on} disabled={!page.agentId || busy} onChange={(on) => onSave({ commentsOn: on })} />
      </div>

      {missing && (
        <Alert tone="warn" className="flex flex-wrap items-center gap-3">
          <span className="min-w-0 flex-1">Facebook hasn&apos;t allowed comment replies for this Page yet. Connect Facebook again and keep “comments” ticked.</span>
          <Button size="sm" variant="secondary" iconRight={<RefreshCw className="size-3.5" />} onClick={onReconnect}>Connect again</Button>
        </Alert>
      )}

      {c.on && (
        <div className="grid gap-4 border-l-2 border-accent-soft pl-4 sm:ml-[3.25rem]">
          <CommentModeCards value={c.mode} disabled={busy} onChange={(mode) => onSave({ commentMode: mode })} />
          <CommentTextFields key={`${c.publicText}|${c.keywords}|${c.mode}`} pageId={page.id} comments={c} busy={busy} onSave={onSave} />
          <p className="text-xs text-muted">
            Replies to replies, your own comments and a second comment from the same person on the same post are skipped, so threads never fill up with the Page.
          </p>
        </div>
      )}
    </section>
  );
}
