import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toBool, toNumber, toText } from "@/lib/api/pick";
import { iso, listOf, rowOf } from "@/lib/conversations/rows";
import type { ReviewRequest, ReviewSettings, ReviewsState } from "@/types/review";

/** Review requests (backend 2027-01-01). Everyone who rates sees the review page; low scores also reach the team. */

const SOURCES = ["appointment", "payment", "manual"] as const;
const maybe = (v: unknown) => (v === null || v === undefined || v === "" ? null : toNumber(v));

const toRequest = (raw: unknown): ReviewRequest => {
  const r = rowOf(raw);
  return {
    id: toText(r.id), source: SOURCES.find((s) => s === r.source) ?? "manual", name: toText(r.name), phone: toText(r.phone), email: toText(r.email),
    leadId: toText(r.lead_id), sent: toBool(r.sent, false), problem: toText(r.problem), rating: maybe(r.rating), feedback: toText(r.feedback),
    clicked: toBool(r.clicked, false), sentAt: iso(r.sent_at), ratedAt: iso(r.rated_at), createdAt: iso(r.created_at),
  };
};

const toSettings = (raw: unknown): ReviewSettings => {
  const r = rowOf(raw);
  return {
    enabled: toBool(r.enabled, false), reviewUrl: toText(r.review_url), businessName: toText(r.business_name),
    afterAppointment: toBool(r.after_appointment, true), afterPayment: toBool(r.after_payment, false), delayHours: toNumber(r.delay_hours) || 2,
    sms: toBool(r.sms, true), email: toBool(r.email, true), message: toText(r.message),
  };
};

export async function fetchReviews(days = 30): Promise<ReviewsState> {
  const { data } = await api.get("/reviews", { params: { days } });
  assertEnvelope(data, "Could not load review requests");
  const s = rowOf(data?.summary);
  return {
    summary: { days: toNumber(s.days) || days, sent: toNumber(s.sent), rated: toNumber(s.rated), average: maybe(s.average), clicked: toNumber(s.clicked), low: toNumber(s.low) },
    requests: listOf(data?.requests).map(toRequest),
    settings: toSettings(data?.settings),
    delays: listOf(data?.delays).map(toNumber).filter((n) => n > 0),
    defaultMessage: toText(data?.default_message),
  };
}

export async function saveReviewSettings(s: Partial<ReviewSettings>): Promise<{ settings: ReviewSettings; message: string }> {
  const body: Record<string, unknown> = {};
  if (s.enabled !== undefined) body.enabled = s.enabled;
  if (s.reviewUrl !== undefined) body.review_url = s.reviewUrl.trim() || null;
  if (s.businessName !== undefined) body.business_name = s.businessName.trim() || null;
  if (s.afterAppointment !== undefined) body.after_appointment = s.afterAppointment;
  if (s.afterPayment !== undefined) body.after_payment = s.afterPayment;
  if (s.delayHours !== undefined) body.delay_hours = s.delayHours;
  if (s.sms !== undefined) body.sms = s.sms;
  if (s.email !== undefined) body.email = s.email;
  if (s.message !== undefined) body.message = s.message.trim() || null;
  const { data } = await api.put("/reviews/settings", body);
  assertEnvelope(data, "Could not save that");
  return { settings: toSettings(data?.settings), message: toText(data?.message) };
}

export async function sendReviewRequest(input: { name: string; phone: string; email: string }): Promise<string> {
  const { data } = await api.post("/reviews/send", { name: input.name.trim() || undefined, phone: input.phone.trim() || undefined, email: input.email.trim() || undefined });
  assertEnvelope(data, "Could not send it");
  return toText(data?.message) || "Review request sent.";
}
