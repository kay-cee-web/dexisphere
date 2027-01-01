import { toBool, toNumber, toText } from "@/lib/api/pick";
import { toCall } from "@/lib/phone/normalize";
import { toMarks } from "@/lib/team/normalize";
import { toTag } from "@/services/tags";
import { normalizeChat } from "@/lib/websiteChat/normalize";
import type {
  CustomerHistory,
  HistoryEvent,
  HistoryEventType,
  InboxCounts,
  InboxItem,
  InboxPage,
  SendLine,
  TeamMarks,
} from "@/types/conversations";

import { iso, listOf, rowOf } from "./rows";
import { toEmailRow } from "./email";

const EVENT_TYPES: HistoryEventType[] = ["conversation", "call", "appointment", "email", "payment", "form", "sequence", "note"];
const CHANNELS = ["web", "sms", "whatsapp", "messenger", "instagram", "telegram", "facebook_comment", "instagram_comment"] as const;

/** One row of `/conversations`: a chat carries `channel` web|sms|whatsapp|messenger|instagram, a call `kind: "call"`. */
export function toInboxItem(raw: unknown): InboxItem | null {
  const r = rowOf(raw);
  const marks: TeamMarks = toMarks(r);
  if (r.kind === "email") {
    const email = toEmailRow(r);
    return email.id ? { ...marks, kind: "email", id: `email-${email.id}`, at: email.at, channel: "email", email } : null;
  }
  if (r.kind === "call") {
    const call = toCall(r);
    return { ...marks, kind: "call", id: `call-${call.id}`, at: iso(r.at) || call.createdAt, channel: "call", call };
  }
  const chat = normalizeChat(r);
  if (!chat.id) return null;
  const channel = CHANNELS.find((c) => c === r.channel) ?? "web";
  return { ...marks, kind: "chat", id: `chat-${chat.id}`, at: iso(r.at) || chat.lastMessageAt, channel, chat };
}

export function toCounts(raw: unknown): InboxCounts {
  const r = rowOf(raw);
  return {
    waiting: toNumber(r.waiting),
    mine: toNumber(r.mine),
    unassigned: toNumber(r.unassigned),
    web: toNumber(r.web),
    sms: toNumber(r.sms),
    whatsapp: toNumber(r.whatsapp),
    messenger: toNumber(r.messenger),
    instagram: toNumber(r.instagram),
    telegram: toNumber(r.telegram),
    comments: toNumber(r.comments),
    call: toNumber(r.call),
    email: toNumber(r.email),
    missed: toNumber(r.missed),
  };
}

export function toInboxPage(data: unknown): InboxPage {
  const d = rowOf(data);
  return {
    items: listOf(d.items).map(toInboxItem).filter((x): x is InboxItem => x !== null),
    nextBefore: toText(d.next_before) || null,
    counts: toCounts(d.counts),
  };
}

const toEvent = (raw: unknown, i: number): HistoryEvent => {
  const r = rowOf(raw);
  const type = EVENT_TYPES.find((t) => t === r.type) ?? "note";
  return {
    key: `${type}-${i}-${toText(r.at)}`,
    type,
    channel: toText(r.channel),
    at: iso(r.at),
    title: toText(r.title),
    detail: toText(r.detail),
    status: toText(r.status),
    link: toText(r.link).startsWith("/") ? toText(r.link) : "",
  };
};

export const toLine = (raw: unknown): SendLine => {
  const r = rowOf(raw);
  return { id: toText(r.id), number: toText(r.number), agentId: toText(r.agent_id), sms: toBool(r.sms, false), whatsapp: toBool(r.whatsapp, false) };
};

export function toHistory(data: unknown): CustomerHistory {
  const d = rowOf(data);
  const c = rowOf(d.customer);
  const s = rowOf(d.summary);
  return {
    customer: {
      id: toText(c.id),
      name: toText(c.name),
      email: toText(c.email),
      phone: toText(c.phone),
      city: toText(c.city),
      country: toText(c.country),
      website: toText(c.website),
      status: toText(c.status),
      score: toText(c.score),
      source: toText(c.source),
      listId: toText(c.list_id),
      listName: toText(c.list_name),
      createdAt: iso(c.created_at),
    },
    summary: {
      conversations: toNumber(s.conversations),
      calls: toNumber(s.calls),
      appointments: toNumber(s.appointments),
      emails: toNumber(s.emails),
      payments: toNumber(s.payments),
      paid: listOf(s.paid).map((p) => ({ currency: toText(rowOf(p).currency) || "USD", amount: toNumber(rowOf(p).amount) })),
      lastContact: iso(s.last_contact),
    },
    events: listOf(d.events).map(toEvent).filter((e) => e.at),
    lines: listOf(d.lines).map(toLine).filter((l) => l.id && l.number),
    tags: listOf(d.tags).map(toTag),
  };
}

/** "US$1,240.00 · €80.00" */
export const paidWords = (paid: { currency: string; amount: number }[]) =>
  paid
    .map((p) => {
      try {
        return new Intl.NumberFormat("en-US", { style: "currency", currency: p.currency }).format(p.amount);
      } catch {
        return `${p.currency} ${p.amount.toFixed(2)}`;
      }
    })
    .join(" · ");
