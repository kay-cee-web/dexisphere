import { toBool, toNumber, toText } from "@/lib/api/pick";
import type { CallTurn, NumberSearch, OwnedNumber, PhoneCall, PhoneInput, PhoneLine, PhoneSettings } from "@/types/phone";

type Row = Record<string, unknown>;

const toInput = (r: Row): PhoneInput => ({
  isActive: toBool(r.is_active, false),
  senderId: toText(r.sms_sender_id),
  phoneNumberId: toText(r.phone_number_id),
  answerCalls: toBool(r.answer_calls, true),
  greeting: toText(r.greeting),
  voice: toText(r.voice) || "marin",
  transferTo: toText(r.transfer_to),
  canBook: toBool(r.can_book, true),
  maxMinutes: toNumber(r.max_minutes) || 10,
  textBack: toBool(r.text_back, true),
  textBackMessage: toText(r.text_back_message),
  answerTexts: toBool(r.answer_texts, false),
  answerWhatsapp: toBool(r.answer_whatsapp, false),
});

const toLine = (r: Row): PhoneLine => ({
  ...toInput(r),
  phoneNumber: toText(r.phone_number),
  callerId: toText(r.caller_id),
  callerIdStatus: (["pending", "verified", "failed"].includes(toText(r.caller_id_status)) ? toText(r.caller_id_status) : "") as PhoneLine["callerIdStatus"],
  lastError: toText(r.last_error),
  messagingError: toText(r.messaging_error),
  conversations: toNumber(r.conversations),
  callsToday: toNumber(r.calls_today),
  minutesMonth: toNumber(r.minutes_month),
});

/** GET/PUT /agents/{id}/phone. */
export function toPhoneSettings(data: unknown): PhoneSettings {
  const d = (data ?? {}) as Row;
  const pricing = (d.pricing ?? {}) as Row;
  return {
    line: d.line && typeof d.line === "object" ? toLine(d.line as Row) : null,
    defaults: toInput((d.defaults ?? {}) as Row),
    senders: (Array.isArray(d.senders) ? d.senders : []).map((s) => ({ id: toText((s as Row).id), number: toText((s as Row).number) })),
    numbers: (Array.isArray(d.numbers) ? d.numbers : []).map((n) => toOwned(n as Row)),
    voices: (Array.isArray(d.voices) ? d.voices : []).map(toText).filter(Boolean),
    tokensPerMinute: toNumber(pricing.tokens_per_minute) || 400,
    tokensPerMinuteNumber: toNumber(pricing.tokens_per_minute_number) || 480,
    monthlyFrom: toNumber(pricing.monthly_from) || 8000,
    textBackExample: toText(((d.defaults ?? {}) as Row).text_back_example),
    textTokensLocal: toNumber(pricing.text_tokens_local) || 300,
    textTokensAbroad: toNumber(pricing.text_tokens_abroad) || 1500,
    ready: toBool(d.ready, false),
  };
}

export const toOwned = (r: Row): OwnedNumber => ({
  id: toText(r.id),
  number: toText(r.number),
  country: toText(r.country),
  locality: toText(r.locality),
  monthlyTokens: toNumber(r.monthly_tokens),
  status: r.status === "grace" ? "grace" : "active",
  renewsAt: toText(r.renews_at),
  graceUntil: toText(r.grace_until),
});

export const toSearch = (d: Row): NumberSearch => {
  const price = (d.price ?? {}) as Row;
  return {
    price: { usd: toNumber(price.usd), tokens: toNumber(price.tokens) },
    numbers: (Array.isArray(d.numbers) ? d.numbers : []).map((n) => {
      const r = n as Row;
      return { number: toText(r.number), friendly: toText(r.friendly) || toText(r.number), locality: toText(r.locality) };
    }),
  };
};

const toTurn = (t: unknown): CallTurn => {
  const r = (t ?? {}) as Row;
  return { role: r.role === "agent" ? "agent" : "caller", text: toText(r.text), at: r.at === null || r.at === undefined ? null : toNumber(r.at) };
};

const toTextBack = (v: unknown): PhoneCall["textBack"] => {
  if (!v || typeof v !== "object") return null;
  const r = v as Row;
  return { sentAt: toText(r.sent_at), status: toText(r.status), error: toText(r.error) };
};

export function toCall(raw: unknown): PhoneCall {
  const r = (raw ?? {}) as Row;
  return {
    id: toText(r.id),
    agentId: toText(r.agent_id),
    agentName: toText(r.agent_name),
    direction: r.direction === "out" ? "out" : "in",
    phone: toText(r.phone),
    name: toText(r.name),
    leadId: toText(r.lead_id),
    status: toText(r.status),
    outcome: toText(r.outcome),
    summary: toText(r.summary),
    booked: toBool(r.booked, false),
    transferred: toBool(r.transferred, false),
    duration: toNumber(r.duration),
    tokens: toNumber(r.tokens),
    error: toText(r.error),
    textBack: toTextBack(r.text_back),
    createdAt: toText(r.created_at),
    endedAt: toText(r.ended_at),
    purpose: toText(r.purpose),
    transcript: (Array.isArray(r.transcript) ? r.transcript : []).map(toTurn).filter((t) => t.text),
  };
}

/** "Jordan Miller" or "+1 512 555 0142". */
export const whoOf = (call: Pick<PhoneCall, "name" | "phone">) => call.name || call.phone || "Unknown caller";

/** 2:05 */
export const minutesOf = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
