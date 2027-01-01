"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Trash2 } from "lucide-react";
import { SettingRow } from "@/components/settings/SettingsSection";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Pill } from "@/components/ui/Pill";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { useAgents } from "@/hooks/useAgents";
import type { MetaPage, MetaPageInput } from "@/types/metaPages";
import { MetaCommentSettings } from "./MetaCommentSettings";

type Props = {
  page: MetaPage;
  busy: boolean;
  onSave: (page: MetaPage, input: MetaPageInput, agentName?: string) => void;
  onRemove: (page: MetaPage) => Promise<void>;
  onReconnect: () => void;
};

function Picture({ src, name, size = 48 }: { src: string; name: string; size?: number }) {
  if (!src) return <span className="grid shrink-0 place-items-center rounded-full bg-accent-soft font-semibold text-accent" style={{ width: size, height: size }}>{name.charAt(0)}</span>;
  // eslint-disable-next-line @next/next/no-img-element -- Meta's hosted Page pictures
  return <img src={src} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
}

/** One Facebook Page: on or off, who answers it, and which of its two channels the agent answers. */
export function MetaPageCard({ page, busy, onSave, onRemove, onReconnect }: Props) {
  const { agents } = useAgents();
  const [confirm, setConfirm] = useState(false);
  const ig = page.instagram;

  return (
    <article className="overflow-hidden rounded-[14px] border border-line bg-surface">
      <header className="flex flex-wrap items-center gap-4 p-5">
        <div className="relative">
          <Picture src={page.picture} name={page.name} />
          <span className="absolute -bottom-0.5 -right-0.5 grid size-5 place-items-center rounded-full bg-paper ring-2 ring-surface">
            <Image src="/logos/messenger.svg" alt="" width={12} height={12} />
          </span>
        </div>
        <div className="grid min-w-0 flex-1 gap-0.5">
          <p className="flex items-center gap-2 truncate text-base font-semibold text-ink">
            {page.name}
            <Pill tone={page.error ? "bad" : page.isActive ? "good" : "neutral"} dot>{page.error ? "Needs attention" : page.isActive ? "On" : "Off"}</Pill>
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5"><Image src="/logos/messenger.svg" alt="" width={13} height={13} />Messenger</span>
            {ig ? (
              <span className="inline-flex items-center gap-1.5"><Image src="/logos/instagram_dm.svg" alt="" width={13} height={13} />@{ig.username}</span>
            ) : (
              <span className="text-faint">No Instagram account linked to this Page</span>
            )}
          </p>
        </div>
        <label htmlFor={`meta-on-${page.id}`} className="flex items-center gap-2.5 text-sm text-ink">
          {page.isActive ? "Messages come in" : "Switched off"}
          <Switch id={`meta-on-${page.id}`} label={`${page.name} on`} checked={page.isActive} disabled={busy} onChange={(on) => onSave(page, { isActive: on })} />
        </label>
      </header>

      {page.error && <Alert className="mx-5 mb-4">{page.error}</Alert>}

      <div className="divide-y divide-line border-t border-line">
        <SettingRow label="Answered by" description="This agent replies from your Knowledge, books appointments and saves people as customers." htmlFor={`meta-agent-${page.id}`}>
          <Select
            id={`meta-agent-${page.id}`}
            size="sm"
            value={page.agentId ?? ""}
            onChange={(e) => onSave(page, { agentId: e.target.value || null }, agents.find((a) => a.id === e.target.value)?.name ?? "")}
            className="w-56"
          >
            <option value="">Nobody — you answer</option>
            {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </Select>
        </SettingRow>
        <SettingRow label="Answer Messenger" description="Messages people send your Page on Facebook.">
          <Switch id={`meta-msg-${page.id}`} label="Answer Messenger" checked={page.answerMessenger} disabled={!page.agentId} onChange={(v) => onSave(page, { answerMessenger: v })} />
        </SettingRow>
        {ig && (
          <SettingRow label="Answer Instagram" description={`Direct messages to @${ig.username}.`}>
            <Switch id={`meta-ig-${page.id}`} label="Answer Instagram" checked={page.answerInstagram} disabled={!page.agentId} onChange={(v) => onSave(page, { answerInstagram: v })} />
          </SettingRow>
        )}
        <SettingRow label="Book appointments" description="Lets the agent offer free times and book them in the chat.">
          <Switch id={`meta-book-${page.id}`} label="Book appointments" checked={page.canBook} disabled={!page.agentId} onChange={(v) => onSave(page, { canBook: v })} />
        </SettingRow>
      </div>

      <div className="border-t border-line">
        <MetaCommentSettings page={page} busy={busy} onSave={(input) => onSave(page, input)} onReconnect={onReconnect} />
      </div>

      <footer className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
        <Link href="/records/inbox" className="inline-flex items-center gap-1.5 text-sm text-ink hover:underline">
          {page.conversations.toLocaleString()} conversation{page.conversations === 1 ? "" : "s"}
          {page.comments.count > 0 && ` and ${page.comments.count.toLocaleString()} comment${page.comments.count === 1 ? "" : "s"}`} in your inbox<ArrowRight className="size-3.5" aria-hidden />
        </Link>
        <Button variant="ghost" size="sm" className="ml-auto" iconRight={<Trash2 className="size-3.5" />} onClick={() => setConfirm(true)}>Remove</Button>
      </footer>

      {confirm && (
        <ConfirmModal
          title={`Remove ${page.name}?`}
          description="Its messages stop coming in and the agent stops answering. The conversations already in your inbox stay."
          confirmLabel="Remove Page"
          onConfirm={async () => { await onRemove(page); return true; }}
          onClose={() => setConfirm(false)}
        />
      )}
    </article>
  );
}
