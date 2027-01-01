"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { useAgents } from "@/hooks/useAgents";

const STEPS = [
  <>Open <a href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">@BotFather</a> in Telegram and send <code className="rounded bg-raised px-1 font-mono text-xs">/newbot</code>.</>,
  <>Give it your business name (for example &ldquo;Glow Studio&rdquo;) and a username ending in <code className="rounded bg-raised px-1 font-mono text-xs">bot</code>.</>,
  <>BotFather replies with a token like <code className="rounded bg-raised px-1 font-mono text-xs">123456789:AAH…</code>. Copy the whole line and paste it here.</>,
];

type Props = { saving: boolean; error: string; first: boolean; onConnect: (token: string, agentId: string) => Promise<boolean> };

/** Connect a Telegram bot: BotFather's three steps, the token, and which agent answers. */
export function TelegramConnect({ saving, error, first, onConnect }: Props) {
  const { agents } = useAgents();
  const [token, setToken] = useState("");
  const [agentId, setAgentId] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (await onConnect(token, agentId)) setToken("");
  };

  return (
    <form onSubmit={submit} className="grid gap-6 rounded-[14px] border border-line bg-surface p-6 sm:p-8 md:grid-cols-[1fr_minmax(280px,360px)]">
      <div className="grid content-start gap-4">
        <span className="grid size-11 place-items-center rounded-2xl bg-paper ring-1 ring-inset ring-line">
          <Image src="/logos/telegram.svg" alt="" width={24} height={24} />
        </span>
        <div className="grid gap-1">
          <p className="text-base font-semibold text-ink">{first ? "Answer customers on Telegram" : "Add another bot"}</p>
          <p className="max-w-[56ch] text-sm text-muted">Customers message your bot; the conversation lands in your inbox and your agent answers from your Knowledge, books appointments and hands over to you when they ask.</p>
        </div>
        <ol className="grid gap-2">
          {STEPS.map((step, i) => (
            <li key={i} className="flex gap-3 text-sm text-ink">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft font-mono text-xs text-accent">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="grid content-start gap-4">
        {error && <Alert tone="bad">{error}</Alert>}
        <TextField id="tg-token" label="Bot token" value={token} onChange={(e) => setToken(e.target.value.trim())} placeholder="123456789:AAH…" autoComplete="off" spellCheck={false} required />
        <label className="grid gap-1.5 text-sm font-medium text-ink">
          Answered by
          <Select value={agentId} onChange={(e) => setAgentId(e.target.value)}>
            <option value="">Your newest agent</option>
            {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </Select>
        </label>
        <Button type="submit" loading={saving} disabled={!token}>Connect bot</Button>
        <p className="text-xs text-muted">The token stays encrypted. Dexisphere points the bot at your inbox itself — there&apos;s no link to paste.</p>
      </div>
    </form>
  );
}
