"use client";

import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Switch } from "@/components/ui/Switch";
import { useWorkspace } from "@/components/workspace/WorkspaceContext";
import { knowledgeHref } from "@/data/knowledge";
import { CHATS_HREF } from "@/data/websiteChat";
import { useWebsiteChatSettings } from "@/hooks/useWebsiteChatSettings";
import { WebsiteChatFields } from "./WebsiteChatFields";
import { WebsiteChatInstall } from "./WebsiteChatInstall";

/**
 * Agent settings › Website chat: the agent answering visitors on the owner's
 * site — switch, look, behaviour, the embed code and a live preview of the
 * saved chat beside the form.
 */
export function WebsiteChatSettings() {
  const { agent } = useWorkspace();
  const state = useWebsiteChatSettings(agent.id);
  const chat = state.current;

  if (state.remote.status === "loading" && !chat) return <Skeleton className="h-96 rounded-2xl" />;
  if (!chat || !state.form) return <Alert>{state.remote.error || "Could not load the website chat."}</Alert>;

  return (
    <div className="grid gap-8 2xl:grid-cols-[minmax(0,1fr)_420px] 2xl:items-start">
      <div className="grid gap-8">
        <section className="flex flex-wrap items-start justify-between gap-4 rounded-[14px] border border-line bg-surface p-5">
          <div className="grid max-w-[60ch] gap-1">
            <h2 className="text-lg font-semibold">Website chat</h2>
            <p className="text-sm text-muted">
              {agent.name} answers visitors on your website from its <Link href={knowledgeHref(agent.id)} className="text-accent hover:underline">Knowledge</Link>,
              books appointments and saves their details. When someone asks for a person you hear about it on WhatsApp and reply from{" "}
              <Link href={CHATS_HREF} className="text-accent hover:underline">Records › Inbox</Link>.
            </p>
          </div>
          <Switch id="wc-active" label="Website chat on" checked={chat.isActive} disabled={state.saving} onChange={state.toggle} />
        </section>

        {state.error && <Alert>{state.error}</Alert>}
        <WebsiteChatFields state={state} agentName={agent.name} />
        <WebsiteChatInstall state={state} />

        {state.dirty && (
          <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-line bg-surface/95 p-3 pl-4 shadow-lg backdrop-blur">
            <p className="text-sm text-muted">{state.exists ? "You have unsaved changes." : "Save to get the code for your website."}</p>
            <div className="flex gap-2">
              {state.exists && <Button variant="ghost" size="sm" onClick={state.discard}>Discard</Button>}
              <Button size="sm" loading={state.saving} onClick={() => void state.save()}>Save</Button>
            </div>
          </div>
        )}
      </div>

      <aside className="grid gap-2 2xl:sticky 2xl:top-8">
        <p className="text-sm font-medium text-ink">Preview</p>
        {state.exists ? (
          <iframe
            key={JSON.stringify(chat)}
            src={chat.previewUrl}
            title="Website chat preview"
            className="h-160 w-full max-w-105 rounded-2xl border border-dashed border-line bg-raised/40"
          />
        ) : (
          <p className="grid h-40 place-items-center rounded-2xl border border-dashed border-line px-6 text-center text-sm text-muted">Save once to see it here.</p>
        )}
        <p className="text-xs text-muted">Shows the saved version, open as a visitor would see it. Messages you send here are real and use tokens.</p>
      </aside>
    </div>
  );
}
