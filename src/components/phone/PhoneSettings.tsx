"use client";

import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Switch } from "@/components/ui/Switch";
import { useWorkspace } from "@/components/workspace/WorkspaceContext";
import { knowledgeHref } from "@/data/knowledge";
import { CALLS_HREF } from "@/data/phone";
import { usePhoneSettings } from "@/hooks/usePhoneSettings";
import { MessagingChannels } from "./MessagingChannels";
import { MissedCallText } from "./MissedCallText";
import { OwnNumber } from "./OwnNumber";
import { PhoneFields } from "./PhoneFields";
import { PhoneTestCall } from "./PhoneTestCall";

/**
 * Agent settings › Phone: the agent answers one of the owner's Twilio numbers
 * and makes the calls it's asked to (`call_phone`). AI minutes are tokens.
 */
export function PhoneSettings() {
  const { agent } = useWorkspace();
  const state = usePhoneSettings(agent.id);
  const s = state.settings;

  if (state.remote.status === "loading" && !s) return <Skeleton className="h-96 rounded-2xl" />;
  if (!s || !state.form) return <Alert>{state.remote.error || "Could not load the phone settings."}</Alert>;

  const line = s.line;
  const onBought = Boolean(line?.phoneNumberId);
  const perMinute = onBought ? s.tokensPerMinuteNumber : s.tokensPerMinute;
  const hasNumber = Boolean(state.form.phoneNumberId || state.form.senderId);

  return (
    <div className="grid max-w-4xl gap-8">
      <section className="flex flex-wrap items-start justify-between gap-4 rounded-[14px] border border-line bg-surface p-5">
        <div className="grid max-w-[62ch] gap-1">
          <h2 className="text-lg font-semibold">Phone</h2>
          <p className="text-sm text-muted">
            {agent.name} picks up your calls, answers from its <Link href={knowledgeHref(agent.id)} className="text-accent hover:underline">Knowledge</Link>,
            books appointments and takes messages, answers texts and WhatsApp on the same number, and calls customers when you ask
            it to in chat. Every call lands in <Link href={CALLS_HREF} className="text-accent hover:underline">Records › Calls</Link> with a transcript.
          </p>
          <p className="font-mono text-xs text-muted">
            {perMinute} tokens a minute (US${(perMinute / 4000).toFixed(2)}){line ? ` · ${line.callsToday} calls today · ${line.minutesMonth} min this month` : ""}
          </p>
        </div>
        <Switch id="ph-active" label="Phone on" checked={state.form.isActive} disabled={state.saving || !hasNumber} onChange={state.toggle} />
      </section>

      {!s.ready && <Alert>Phone calls aren&apos;t switched on for this server yet.</Alert>}
      {(state.error || line?.lastError) && <Alert>{state.error || line?.lastError}</Alert>}
      <PhoneFields state={state} agentName={agent.name} agentId={agent.id} />
      <MessagingChannels state={state} agentName={agent.name} agentId={agent.id} />
      <MissedCallText state={state} agentName={agent.name} />
      {line?.phoneNumber && <OwnNumber key={line.phoneNumber} agentId={agent.id} line={line} />}
      <PhoneTestCall agentId={agent.id} agentName={agent.name} disabled={!line?.isActive || state.dirty} />

      {state.dirty && (
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-line bg-surface/95 p-3 pl-4 shadow-lg backdrop-blur">
          <p className="text-sm text-muted">You have unsaved changes.</p>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={state.discard}>Discard</Button>
            <Button size="sm" loading={state.saving} onClick={() => void state.save()}>Save</Button>
          </div>
        </div>
      )}
    </div>
  );
}
