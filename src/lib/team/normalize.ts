import { toNumber, toText } from "@/lib/api/pick";
import { iso, listOf, rowOf, type Row } from "@/lib/conversations/rows";
import type { TeamMarks } from "@/types/conversations";
import type { InboxNote, InboxReport, InboxSettings, ResponseTime, SavedReply, TeamState, Teammate } from "@/types/team";

/** A number, or null when the server says there isn't one yet. */
const maybe = (v: unknown): number | null => (v === null || v === undefined || v === "" ? null : toNumber(v));

/** `team` on a single chat or email read: who has it and how many notes. */
export const toMarks = (raw: unknown): TeamMarks => {
  const r = rowOf(raw);
  return { assignee: r.assignee ? toTeammate(r.assignee) : null, notes: toNumber(r.notes) };
};

export const toTeammate = (raw: unknown): Teammate => {
  const r = rowOf(raw);
  return { id: toText(r.id), name: toText(r.name) || toText(r.email), email: toText(r.email), picture: toText(r.picture), role: toText(r.role) };
};

export const toNote = (raw: unknown): InboxNote => {
  const r = rowOf(raw);
  const a = rowOf(r.author);
  return { id: toText(r.id), body: toText(r.body), author: { id: toText(a.id), name: toText(a.name) || "Former teammate", picture: toText(a.picture) }, at: iso(r.at) };
};

export const toSavedReply = (raw: unknown): SavedReply => {
  const r = rowOf(raw);
  return { id: toText(r.id), title: toText(r.title), body: toText(r.body), shortcut: toText(r.shortcut), uses: toNumber(r.uses), updatedAt: iso(r.updated_at) };
};

export const toSettings = (raw: unknown): InboxSettings => {
  const r = rowOf(raw);
  const choices = listOf(r.choices).map(toNumber).filter((n) => n > 0);
  return { autoCloseHours: maybe(r.auto_close_hours), choices: choices.length ? choices : [12, 24, 48, 72, 168] };
};

export const toTeam = (data: unknown): TeamState => {
  const d = rowOf(data);
  return {
    people: listOf(d.people).map(toTeammate).filter((p) => p.id),
    me: toText(d.me),
    settings: toSettings(d.settings),
    savedReplies: listOf(d.saved_replies).map(toSavedReply),
  };
};

const toTime = (raw: unknown): ResponseTime => {
  const r = rowOf(raw);
  return { avg: maybe(r.avg), median: maybe(r.median), n: toNumber(r.n) };
};

export function toReport(data: unknown): InboxReport {
  const d = rowOf(data);
  const t = rowOf(d.totals);
  const heat = listOf(d.heatmap).map((row) => listOf(row).map(toNumber));
  return {
    days: toNumber(d.days) || 30,
    timezone: toText(d.timezone) || "UTC",
    totals: {
      conversations: toNumber(t.conversations),
      previous: toNumber(t.previous),
      aiResolved: toNumber(t.ai_resolved),
      personResolved: toNumber(t.person_resolved),
      aiShare: maybe(t.ai_share),
      handedOver: toNumber(t.handed_over),
      open: toNumber(t.open),
      waiting: toNumber(t.waiting),
      unassignedHuman: toNumber(t.unassigned_human),
      firstResponse: toTime(t.first_response),
      personAfterHandoff: toTime(t.person_after_handoff),
    },
    daily: listOf(d.daily).map((raw) => {
      const r = rowOf(raw);
      return { date: toText(r.date), conversations: toNumber(r.conversations), ai: toNumber(r.ai), person: toNumber(r.person) };
    }),
    heatmap: heat.length === 7 ? heat : Array.from({ length: 7 }, () => Array(24).fill(0)),
    channels: listOf(d.channels).map((raw) => {
      const r: Row = rowOf(raw);
      return { channel: toText(r.channel), conversations: toNumber(r.conversations), aiResolved: toNumber(r.ai_resolved), personResolved: toNumber(r.person_resolved), handedOver: toNumber(r.handed_over), firstResponse: maybe(r.first_response) };
    }),
    people: listOf(d.people).map((raw) => {
      const r = rowOf(raw);
      return { id: toText(r.id), name: toText(r.name), picture: toText(r.picture), assigned: toNumber(r.assigned), replies: toNumber(r.replies), resolved: toNumber(r.resolved), firstReply: maybe(r.first_reply) };
    }),
  };
}

/** Seconds as "45s", "12m", "3h 20m", "2d". */
export function duration(seconds: number | null): string {
  if (seconds === null) return "—";
  if (seconds < 60) return `${seconds}s`;
  const m = Math.round(seconds / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 48) return m % 60 ? `${h}h ${m % 60}m` : `${h}h`;
  return `${Math.round(h / 24)}d`;
}
