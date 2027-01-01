/** A link a customer pays on, made on one of the workspace's payment accounts (`/payment-links`). */
export type PaymentLink = {
  id: string;
  provider: string;
  amount: number;
  currency: string;
  /** Formatted by the server: "US$120.00", "₦25,000.00". */
  label: string;
  description: string;
  customerName: string;
  customerEmail: string;
  url: string;
  status: "open" | "paid" | "cancelled";
  chatId: string;
  leadId: string;
  byAgent: boolean;
  paidAt: string;
  createdAt: string;
};

export type PaymentAccount = { id: string; provider: string; currency: string };

export type PaymentLinksState = { links: PaymentLink[]; accounts: PaymentAccount[]; needsEmail: string[] };

export type PaymentLinkInput = { amount: string; currency: string; description: string; customerName?: string; customerEmail?: string; chatId?: string; connectionId?: string };
