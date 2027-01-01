"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PanelHeading } from "@/components/app/SettingsPanels";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { connectTelegramBot, disconnectTelegramBot, fetchTelegramBots, reconnectTelegramBot, updateTelegramBot } from "@/services/telegram";
import type { TelegramBot } from "@/types/tags";
import { TelegramBotCard } from "./TelegramBotCard";
import { TelegramConnect } from "./TelegramConnect";

/** Settings › Telegram: the workspace's bots customers message, and the agent answering each. */
export function TelegramPanel() {
  const state = useAsync(fetchTelegramBots, [], "Could not load your Telegram bots");
  const [bots, setBots] = useState<TelegramBot[] | null>(null);
  const list = bots ?? state.data ?? [];
  const [busy, setBusy] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState<TelegramBot | null>(null);
  const put = (b: TelegramBot) => setBots([b, ...list.filter((x) => x.id !== b.id)].sort((x, y) => Number(y.id) - Number(x.id)));

  const connect = async (token: string, agentId: string) => {
    setSaving(true);
    setError("");
    try {
      const res = await connectTelegramBot(token, agentId);
      put(res.bot);
      toast.success(res.message);
      return true;
    } catch (err) {
      const msg = extractApiError(err, "Could not connect the bot");
      setError(msg);
      toast.error(msg);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const run = async (bot: TelegramBot, job: () => Promise<TelegramBot>, done: string) => {
    setBusy(bot.id);
    try {
      put(await job());
      toast.success(done);
    } catch (err) {
      toast.error(extractApiError(err, "Could not save that"));
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="grid gap-6">
      <PanelHeading title="Telegram" description="Your own Telegram bot answers customers. Conversations land in your inbox beside your website chat, texts, WhatsApp, Messenger and Instagram." />
      {state.status === "loading" && <Skeleton className="h-64 rounded-[14px]" />}
      {state.status === "error" && <p className="text-sm text-bad">{state.error}</p>}
      {list.map((b) => (
        <TelegramBotCard key={b.id} bot={b} busy={busy === b.id}
          onSave={(bot, patch) => void run(bot, () => updateTelegramBot(bot.id, patch), "Saved.")}
          onReconnect={(bot) => void run(bot, () => reconnectTelegramBot(bot.id), "Connected again.")}
          onRemove={setRemoving} />
      ))}
      {state.status !== "loading" && <TelegramConnect saving={saving} error={error} first={!list.length} onConnect={connect} />}
      {removing && (
        <ConfirmModal
          title={`Disconnect @${removing.username}?`}
          description="Messages to the bot stop coming in. Its conversations stay in your inbox."
          confirmLabel="Disconnect"
          onConfirm={async () => {
            try {
              toast.success(await disconnectTelegramBot(removing.id));
              setBots(list.filter((b) => b.id !== removing.id));
              return true;
            } catch (err) {
              toast.error(extractApiError(err, "Could not disconnect it"));
              return false;
            }
          }}
          onClose={() => setRemoving(null)}
        />
      )}
    </div>
  );
}
