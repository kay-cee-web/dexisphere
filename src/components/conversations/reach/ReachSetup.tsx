"use client";

import Link from "next/link";
import { ArrowRight, Inbox, MessageCircle, Phone } from "lucide-react";
import { buttonStyles } from "@/components/ui/button-styles";
import { Button } from "@/components/ui/Button";
import { useConnectorFlows } from "@/components/plugins/ConnectorFlows";
import { CONNECTORS_BY_KEY } from "@/data/connectors";
import { MAILBOXES_HREF } from "@/data/inbox";
import { phoneSettingsHref } from "@/data/phone";
import type { ReachNeed, ReachOptions } from "@/types/conversations";

const COPY: Record<ReachNeed, { icon: typeof Phone; title: string; body: string }> = {
  phone: {
    icon: Phone,
    title: "Calls and texts need a phone number",
    body: "Give one of your agents a number: buy one from Dexisphere in a minute, or use your own Twilio number. The agent then calls and texts from it, and answers when people ring or text back.",
  },
  whatsapp: {
    icon: MessageCircle,
    title: "WhatsApp isn't on for any of your numbers",
    body: "Put an agent's number on WhatsApp: a number bought in Dexisphere connects with Facebook in a couple of minutes, under your business name. Your own Twilio number needs to be a WhatsApp sender in Twilio first. Replies come to this inbox.",
  },
  mailbox: {
    icon: Inbox,
    title: "Connect a mailbox to email from here",
    body: "Gmail, Yahoo, Zoho or any IMAP mailbox with an app password, or Outlook by signing in with Microsoft. Emails go out from your own address and land in their history.",
  },
};

/** What the picked way of reaching someone needs, and the one button that sets it up (a mailbox connects right here). */
export function ReachSetup({ need, options }: { need: ReachNeed; options: ReachOptions }) {
  const flows = useConnectorFlows();
  const copy = COPY[need];
  const lineAgent = options.lines[0]?.agentId;
  const agentId = need === "whatsapp" ? lineAgent || options.phoneAgentId : options.phoneAgentId;

  return (
    <div className="grid justify-items-start gap-4 rounded-xl border border-dashed border-line bg-raised/40 p-5">
      <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent">
        <copy.icon className="size-5" aria-hidden />
      </span>
      <div className="grid gap-1.5">
        <p className="text-sm font-semibold text-ink">{copy.title}</p>
        <p className="max-w-[56ch] text-sm leading-relaxed text-muted">{copy.body}</p>
      </div>
      {need === "mailbox" ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => flows?.connect(CONNECTORS_BY_KEY.mailbox)} iconRight={<ArrowRight className="size-3.5" />}>Connect a mailbox</Button>
          <Link href={MAILBOXES_HREF} className="text-sm text-muted hover:text-ink">Manage mailboxes</Link>
        </div>
      ) : agentId ? (
        <Link href={phoneSettingsHref(agentId)} className={buttonStyles({ size: "md" })}>
          {need === "whatsapp" ? (options.lines.some((l) => l.bought) ? "Put my number on WhatsApp" : "Switch on WhatsApp") : "Set up a phone number"}
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      ) : (
        <Link href="/agents/all" className={buttonStyles({ size: "md" })}>
          Create an agent first
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      )}
    </div>
  );
}
