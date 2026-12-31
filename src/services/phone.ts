import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toNumber, toText } from "@/lib/api/pick";
import { toCall, toPhoneSettings, toSearch } from "@/lib/phone/normalize";
import type { CallFilter } from "@/data/phone";
import type { NumberSearch, PhoneCall, PhoneInput, PhoneSettings } from "@/types/phone";

/**
 * Phone calls (backend 2026-12-30). Switching a line on points the user's
 * Twilio number at Dexisphere through Twilio's API, so nobody pastes a URL
 * into Twilio. A refusal (a number not in that account, another agent on it)
 * comes back as 422 with the backend's words.
 */
const path = (agentId: string) => `/agents/${encodeURIComponent(agentId)}/phone`;

const KEYS: Record<keyof PhoneInput, string> = {
  isActive: "is_active", senderId: "sms_sender_id", phoneNumberId: "phone_number_id", answerCalls: "answer_calls", greeting: "greeting",
  voice: "voice", transferTo: "transfer_to", canBook: "can_book", maxMinutes: "max_minutes", textBack: "text_back",
  textBackMessage: "text_back_message", answerTexts: "answer_texts", answerWhatsapp: "answer_whatsapp",
};

const toPayload = (input: Partial<PhoneInput>) =>
  Object.fromEntries(
    Object.entries(input)
      // A line runs on one kind of number, so only the one picked is sent.
      .filter(([k, v]) => !((k === "senderId" || k === "phoneNumberId") && !v))
      .map(([k, v]) => [KEYS[k as keyof PhoneInput], k === "senderId" || k === "phoneNumberId" ? Number(v) : v]),
  );

export async function fetchPhone(agentId: string): Promise<PhoneSettings> {
  const { data } = await api.get(path(agentId));
  assertEnvelope(data, "Could not load the phone settings");
  return toPhoneSettings(data);
}

export async function savePhone(agentId: string, input: Partial<PhoneInput>): Promise<{ settings: PhoneSettings; message: string }> {
  const { data } = await api.put(path(agentId), toPayload(input));
  assertEnvelope(data, "Could not save the phone settings");
  return { settings: toPhoneSettings(data), message: toText(data?.message) || "Saved." };
}

/** The agent rings this number so the owner can hear it. A real call: it uses tokens. */
export async function testCall(agentId: string, to: string): Promise<string> {
  const { data } = await api.post(`${path(agentId)}/test-call`, { to });
  assertEnvelope(data, "Could not place the call");
  return toText(data?.message) || "Calling now.";
}

export type CallsPage = { calls: PhoneCall[]; total: number; live: number };

export async function fetchCalls(filter: CallFilter = ""): Promise<CallsPage> {
  const params = filter === "missed" ? { status: "missed" } : filter ? { direction: filter } : {};
  const { data } = await api.get("/calls", { params: { ...params, per_page: 100 } });
  assertEnvelope(data, "Could not load calls");
  return {
    calls: Array.isArray(data?.calls) ? data.calls.map(toCall) : [],
    total: toNumber(data?.total),
    live: toNumber(data?.live),
  };
}

export async function fetchCall(id: string): Promise<PhoneCall> {
  const { data } = await api.get(`/calls/${encodeURIComponent(id)}`);
  assertEnvelope(data, "Could not load the call");
  return toCall(data?.call);
}

export async function deleteCall(id: string): Promise<string> {
  const { data } = await api.delete(`/calls/${encodeURIComponent(id)}`);
  assertEnvelope(data, "Could not delete the call");
  return toText(data?.message) || "Call deleted.";
}

/* ── Numbers Dexisphere sells, and the user's own number as caller ID ── */

export async function fetchCountries(): Promise<{ iso: string; name: string }[]> {
  const { data } = await api.get("/phone/countries");
  assertEnvelope(data, "Could not load the countries");
  return (Array.isArray(data?.countries) ? data.countries : []).map((c: { iso: string; name: string }) => ({ iso: toText(c.iso), name: toText(c.name) }));
}

export async function searchNumbers(country: string, areaCode: string): Promise<NumberSearch> {
  const { data } = await api.get("/phone/numbers/available", { params: { country, area_code: areaCode || undefined } });
  assertEnvelope(data, "Could not search numbers");
  return toSearch(data);
}

/** Buys the number (the first month is charged) and puts the agent on it. */
export async function buyNumber(agentId: string, number: string, country: string): Promise<{ settings: PhoneSettings; message: string }> {
  const { data } = await api.post(`${path(agentId)}/numbers`, { number, country });
  assertEnvelope(data, "Could not buy the number");
  return { settings: toPhoneSettings(data), message: toText(data?.message) };
}

export async function releaseNumber(id: string): Promise<string> {
  const { data } = await api.delete(`/phone/numbers/${encodeURIComponent(id)}`);
  assertEnvelope(data, "Could not give the number back");
  return toText(data?.message) || "Number given back.";
}

/** Twilio rings the number; the user types the code returned here. */
export async function verifyCallerId(agentId: string, number: string): Promise<{ code: string; message: string }> {
  const { data } = await api.post(`${path(agentId)}/caller-id`, { number });
  assertEnvelope(data, "Could not start the check");
  return { code: toText(data?.code), message: toText(data?.message) };
}

export async function fetchCallerId(agentId: string): Promise<{ number: string; status: string }> {
  const { data } = await api.get(`${path(agentId)}/caller-id`);
  assertEnvelope(data, "Could not check the number");
  return { number: toText(data?.caller_id), status: toText(data?.caller_id_status) };
}

export async function clearCallerId(agentId: string): Promise<string> {
  const { data } = await api.delete(`${path(agentId)}/caller-id`);
  assertEnvelope(data, "Could not remove the number");
  return toText(data?.message);
}
