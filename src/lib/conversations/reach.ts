import { toText } from "@/lib/api/pick";
import { toSenders } from "@/lib/campaigns/sender";
import { toTemplate } from "@/lib/whatsapp/normalize";
import type { ReachKind, ReachNeed, ReachOptions } from "@/types/conversations";
import { toLine } from "./normalize";
import { listOf, rowOf } from "./rows";

/** `GET /conversations/reach` → the lines (with their agent's name) and email senders. */
export function toReachOptions(data: unknown): ReachOptions {
  const d = rowOf(data);
  return {
    lines: listOf(d.lines)
      .map((raw) => {
        const r = rowOf(raw);
        return { ...toLine(raw), agentName: toText(r.agent_name), windowUntil: toText(r.window_until), templates: listOf(r.templates).map(toTemplate), bought: Boolean(r.bought) };
      })
      .filter((l) => l.id && l.number),
    senders: toSenders(d.senders),
    phoneAgentId: toText(d.phone_agent_id),
  };
}

/** What a kind of reach needs that isn't there yet, or null when it can go. */
export function missingFor(kind: ReachKind, options: ReachOptions): ReachNeed | null {
  if (kind === "email") return options.senders.length ? null : "mailbox";
  if (kind === "whatsapp") return options.lines.some((l) => l.whatsapp) ? null : "whatsapp";
  return options.lines.some((l) => l.sms) ? null : "phone";
}

/** The lines a kind can go from: WhatsApp needs it switched on; calls and texts need the line on. */
export const linesFor = (kind: ReachKind, options: ReachOptions) =>
  options.lines.filter((l) => (kind === "whatsapp" ? l.whatsapp : l.sms));

/** Rough SMS parts for a text (GSM 160/153, Unicode 70/67), shown under the box. */
export function smsParts(text: string): number {
  if (!text) return 0;
  const unicode = /[^\x00-\x7F£¥èéùìòÇØøÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ¡ÄÖÑÜ§¿äöñüà€]/.test(text);
  const [one, many] = unicode ? [70, 67] : [160, 153];
  return text.length <= one ? 1 : Math.ceil(text.length / many);
}
