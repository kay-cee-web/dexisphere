"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { CopyField } from "@/components/ui/CopyField";
import type { WebsiteChatSettingsState } from "@/hooks/useWebsiteChatSettings";

/** The one line to paste on the site, and a way to retire it if it ends up somewhere it shouldn't. */
export function WebsiteChatInstall({ state }: { state: WebsiteChatSettingsState }) {
  const [confirm, setConfirm] = useState(false);
  const chat = state.current;
  if (!chat || !state.exists) return null;

  return (
    <SettingsSection title="Add it to your website" description="Paste this just before </body> on every page where the chat should appear — or in your site builder's custom code box.">
      <div className="grid gap-3 p-4">
        <CopyField label="Embed code" value={chat.embed} variant="block" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            <span className="font-mono text-ink">{chat.repliesToday.toLocaleString()}</span> of {chat.dailyLimit.toLocaleString()} replies used today ·{" "}
            <span className="font-mono text-ink">{chat.chats.toLocaleString()}</span> chats so far
          </p>
          <Button variant="ghost" size="sm" iconRight={<RefreshCw className="size-3.5" />} onClick={() => setConfirm(true)}>
            New code
          </Button>
        </div>
      </div>
      {confirm && (
        <ConfirmModal
          title="Make a new code?"
          description="The code on your site stops working at once, until you replace it with the new one."
          confirmLabel="Make new code"
          onConfirm={state.rotate}
          onClose={() => setConfirm(false)}
        />
      )}
    </SettingsSection>
  );
}
