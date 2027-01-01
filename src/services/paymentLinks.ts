import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toBool, toNumber, toText } from "@/lib/api/pick";
import { iso, listOf, rowOf } from "@/lib/conversations/rows";
import type { PaymentLink, PaymentLinkInput, PaymentLinksState } from "@/types/paymentLink";

/** Payment links (backend 2027-01-01): made on the workspace's Stripe, PayPal, Paystack or Flutterwave; paid links are marked by the account's webhook. */

const STATUS = ["open", "paid", "cancelled"] as const;

export const toPaymentLink = (raw: unknown): PaymentLink => {
  const r = rowOf(raw);
  return {
    id: toText(r.id), provider: toText(r.provider), amount: toNumber(r.amount), currency: toText(r.currency), label: toText(r.label),
    description: toText(r.description), customerName: toText(r.customer_name), customerEmail: toText(r.customer_email), url: toText(r.url),
    status: STATUS.find((s) => s === r.status) ?? "open", chatId: toText(r.chat_id), leadId: toText(r.lead_id), byAgent: toBool(r.by_agent, false),
    paidAt: iso(r.paid_at), createdAt: iso(r.created_at),
  };
};

export async function fetchPaymentLinks(chatId?: string): Promise<PaymentLinksState> {
  const { data } = await api.get("/payment-links", { params: { chat_id: chatId || undefined } });
  assertEnvelope(data, "Could not load payment links");
  return {
    links: listOf(data?.links).map(toPaymentLink),
    accounts: listOf(data?.accounts).map((a) => { const r = rowOf(a); return { id: toText(r.id), provider: toText(r.provider), currency: toText(r.currency) }; }),
    needsEmail: listOf(data?.needs_email).map((x) => toText(x)),
  };
}

export async function createPaymentLink(input: PaymentLinkInput): Promise<PaymentLink> {
  const { data } = await api.post("/payment-links", {
    amount: Number(input.amount), currency: input.currency.trim().toUpperCase() || undefined, description: input.description.trim(),
    customer_name: input.customerName?.trim() || undefined, customer_email: input.customerEmail?.trim() || undefined,
    chat_id: input.chatId ? Number(input.chatId) : undefined, connection_id: input.connectionId ? Number(input.connectionId) : undefined,
  });
  assertEnvelope(data, "Could not make the link");
  return toPaymentLink(data?.link);
}
