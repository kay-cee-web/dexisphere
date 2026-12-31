import type { PhoneCall } from "@/types/phone";
import type { VisitorChat } from "@/types/websiteChat";

/** web = the website chat; sms and whatsapp = an agent's phone line; call = a phone call; email = a sorted email. */
export type InboxChannel = "web" | "sms" | "whatsapp" | "call" | "email";
export type InboxTab = "" | "waiting" | InboxChannel;

/** One row of `GET /conversations`: a conversation or a call, newest first. */
export type InboxItem =
  | { kind: "chat"; id: string; at: string; channel: Exclude<InboxChannel, "call" | "email">; chat: VisitorChat }
  | { kind: "call"; id: string; at: string; channel: "call"; call: PhoneCall }
  | { kind: "email"; id: string; at: string; channel: "email"; email: EmailRow };

/** drafted: a reply waits for approval · needs_review: a person should handle it · sent / auto_sent: answered. */
export type EmailStatus = "sorted" | "drafted" | "needs_review" | "sent" | "auto_sent" | "dismissed" | "failed";

/** One email the inbox assistant sorted (`/conversations`, `/conversations/email/{id}`). */
export type EmailRow = {
  id: string;
  mailboxId: string;
  mailbox: string;
  fromName: string;
  fromEmail: string;
  subject: string;
  summary: string;
  preview: string;
  category: string;
  categoryLabel: string;
  priority: "" | "high" | "medium" | "low";
  status: EmailStatus;
  needsReview: boolean;
  reviewReason: string;
  hasDraft: boolean;
  sentBy: "" | "user" | "auto" | "agent";
  sentAt: string;
  error: string;
  leadId: string;
  /** In a thread read only. */
  body: string;
  replyTo: string;
  draftSubject: string;
  draftBody: string;
  at: string;
};

export type EmailThread = {
  email: EmailRow;
  /** Earlier emails from the same person to the same mailbox, oldest first. */
  earlier: EmailRow[];
  mailbox: { id: string; email: string; provider: string; authType: "password" | "oauth"; canSend: boolean; replyMode: "draft" | "auto" | "custom"; assistant: boolean; active: boolean } | null;
};

export type InboxCounts = { waiting: number; web: number; sms: number; whatsapp: number; call: number; email: number; missed: number };

export type InboxPage = { items: InboxItem[]; nextBefore: string | null; counts: InboxCounts };

export type HistoryEventType = "conversation" | "call" | "appointment" | "email" | "payment" | "form" | "sequence" | "note";

/** One thing that happened with a customer (`GET /leads/{id}/history`). */
export type HistoryEvent = {
  key: string;
  type: HistoryEventType;
  channel: string;
  at: string;
  title: string;
  detail: string;
  status: string;
  link: string;
};

export type CustomerProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  website: string;
  status: string;
  score: string;
  source: string;
  listId: string;
  listName: string;
  createdAt: string;
};

/** A phone line the owner can text or WhatsApp a customer from. */
export type SendLine = { id: string; number: string; agentId: string; sms: boolean; whatsapp: boolean };

export type CustomerHistory = {
  customer: CustomerProfile;
  summary: {
    conversations: number;
    calls: number;
    appointments: number;
    emails: number;
    payments: number;
    paid: { currency: string; amount: number }[];
    lastContact: string;
  };
  events: HistoryEvent[];
  lines: SendLine[];
};
