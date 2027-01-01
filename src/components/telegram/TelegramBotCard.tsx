"use client";

import Image from "next/image";
import Link from "next/link";
import { ExternalLink, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { SwitchField } from "@/components/ui/SwitchField";
import { useAgents } from "@/hooks/useAgents";
import type { TelegramBot } from "@/types/tags";

type Props = {
  bot: TelegramBot;
  busy: boolean;
  onSave: (bot: TelegramBot, patch: { agentId?: string; answer?: boolean; canBook?: boolean }) => void;
  onReconnect: (bot: TelegramBot) => void;
  onRemove: (bot: TelegramBot) => void;
};

/** One connected bot: who answers it, whether the agent replies and books, and its conversations. */
export function TelegramBotCard({ bot, busy, onSave, onReconnect, onRemove }: Props) {
  const { agents } = useAgents();

  return (
    <section className="grid gap-5 rounded-[14px] border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-paper ring-1 ring-inset ring-line"><Image src="/logos/telegram.svg" alt="" width={24} height={24} /></span>
        <div className="grid min-w-0 flex-1 gap-0.5">
          <p className="truncate text-base font-semibold text-ink">{bot.name || bot.username}</p>
          <a href={bot.link} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-1 font-mono text-xs text-accent hover:underline">@{bot.username}<ExternalLink className="size-3" aria-hidden /></a>
        </div>
        <Link href="/records/inbox" className="text-sm text-muted hover:text-ink">{bot.conversations.toLocaleString()} conversation{bot.conversations === 1 ? "" : "s"}</Link>
      </div>

      {bot.error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-bad-soft px-3.5 py-2.5 text-sm text-bad">
          <span>{bot.error}</span>
          <Button type="button" size="sm" variant="secondary" iconRight={<RefreshCw className="size-3.5" />} loading={busy} onClick={() => onReconnect(bot)}>Connect again</Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium text-ink">
          Answered by
          <Select value={bot.agentId} disabled={busy} onChange={(e) => onSave(bot, { agentId: e.target.value })}>
            <option value="">Nobody (waits for a person)</option>
            {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </Select>
        </label>
        <div className="grid gap-3">
          <SwitchField id={`tg-answer-${bot.id}`} label="The agent answers" hint="Off: every message waits for you in the inbox." checked={bot.answer} disabled={busy} onChange={(v) => onSave(bot, { answer: v })} />
          <SwitchField id={`tg-book-${bot.id}`} label="It can book appointments" checked={bot.canBook} disabled={busy} onChange={(v) => onSave(bot, { canBook: v })} />
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="button" variant="ghost" size="sm" iconRight={<Trash2 className="size-3.5" />} disabled={busy} onClick={() => onRemove(bot)}>Disconnect</Button>
      </div>
    </section>
  );
}
