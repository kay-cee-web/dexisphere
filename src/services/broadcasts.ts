import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toBool, toNumber, toText } from "@/lib/api/pick";
import { senderIds } from "@/lib/campaigns/sender";
import { iso, listOf, rowOf } from "@/lib/conversations/rows";
import type { SenderValue } from "@/types/campaigns";
import type { Audience, Broadcast, BroadcastInput, BroadcastPreview, BroadcastRecipient, BroadcastsState } from "@/types/tags";

/** Broadcasts (backend 2027-01-01): one message to tags and lists, by text, WhatsApp template or email. */

const CHANNELS = ["sms", "whatsapp", "email"] as const;
const STATUSES = ["scheduled", "sending", "sent", "cancelled", "failed"] as const;
const ids = (v: unknown) => listOf(v).map((x) => toText(x));

const toAudience = (raw: unknown): Audience => {
  const r = rowOf(raw);
  return { tagIds: ids(r.tag_ids), listIds: ids(r.list_ids), match: r.match === "all" ? "all" : "any" };
};
const audienceBody = (a: Audience) => ({ tag_ids: a.tagIds.map(Number), list_ids: a.listIds.map(Number), match: a.match });

export const toBroadcast = (raw: unknown): Broadcast => {
  const r = rowOf(raw);
  const s = rowOf(r.stats);
  return {
    id: toText(r.id), name: toText(r.name), channel: CHANNELS.find((c) => c === r.channel) ?? "sms", status: STATUSES.find((c) => c === r.status) ?? "scheduled",
    audience: toAudience(r.audience), body: toText(r.body), subject: toText(r.subject), recipients: toNumber(r.recipients), skipped: toNumber(r.skipped),
    skippedWhy: r.skipped_why ? (rowOf(r.skipped_why) as Broadcast["skippedWhy"]) : null,
    stats: { sent: toNumber(s.sent), failed: toNumber(s.failed), queued: toNumber(s.queued) },
    error: toText(r.error), sendAt: iso(r.send_at), finishedAt: iso(r.finished_at), createdAt: iso(r.created_at),
  };
};

export async function fetchBroadcasts(): Promise<BroadcastsState> {
  const { data } = await api.get("/broadcasts");
  assertEnvelope(data, "Could not load broadcasts");
  return {
    broadcasts: listOf(data?.broadcasts).map(toBroadcast),
    lines: listOf(data?.lines).map((x) => { const r = rowOf(x); return { id: toText(r.id), number: toText(r.number), whatsapp: toBool(r.whatsapp, false) }; }),
    templates: listOf(data?.templates).map((x) => { const r = rowOf(x); return { id: toText(r.id), name: toText(r.name), body: toText(r.body), variables: ids(r.variables) }; }),
  };
}

export async function previewBroadcast(channel: BroadcastInput["channel"], audience: Audience): Promise<BroadcastPreview> {
  const { data } = await api.post("/broadcasts/preview", { channel, audience: audienceBody(audience) });
  assertEnvelope(data, "Could not count the audience");
  const s = rowOf(data?.skipped);
  return {
    total: toNumber(data?.total), reachable: toNumber(data?.reachable),
    skipped: { no_contact: toNumber(s.no_contact), opted_out: toNumber(s.opted_out), duplicate: toNumber(s.duplicate) },
    sample: listOf(data?.sample).map((x) => { const r = rowOf(x); return { name: toText(r.name), to: toText(r.to) }; }),
  };
}

export async function createBroadcast(input: BroadcastInput): Promise<{ broadcast: Broadcast; message: string }> {
  const { data } = await api.post("/broadcasts", {
    name: input.name.trim(), channel: input.channel, audience: audienceBody(input.audience),
    body: input.channel === "whatsapp" ? undefined : input.body, subject: input.channel === "email" ? input.subject : undefined,
    line_id: input.channel === "email" ? undefined : Number(input.lineId) || undefined,
    template_id: input.channel === "whatsapp" ? Number(input.templateId) || undefined : undefined,
    variables: input.channel === "whatsapp" ? input.variables : undefined,
    ...(input.channel === "email" && input.sender ? senderIds(input.sender as SenderValue) : {}),
    send_at: input.sendAt ? new Date(input.sendAt).toISOString() : undefined,
  });
  assertEnvelope(data, "Could not create the broadcast");
  return { broadcast: toBroadcast(data?.broadcast), message: toText(data?.message) };
}

export async function fetchBroadcast(id: string): Promise<{ broadcast: Broadcast; recipients: BroadcastRecipient[] }> {
  const { data } = await api.get(`/broadcasts/${encodeURIComponent(id)}`);
  assertEnvelope(data, "Could not load the broadcast");
  return {
    broadcast: toBroadcast(data?.broadcast),
    recipients: listOf(data?.recipients).map((x) => { const r = rowOf(x); return { leadId: toText(r.lead_id), to: toText(r.to), name: toText(r.name), status: toText(r.status), error: toText(r.error), sentAt: iso(r.sent_at) }; }),
  };
}

export async function cancelBroadcast(id: string): Promise<string> {
  const { data } = await api.post(`/broadcasts/${encodeURIComponent(id)}/cancel`);
  assertEnvelope(data, "Could not cancel it");
  return toText(data?.message);
}
