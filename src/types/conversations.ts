import type { CampaignSender } from "@/types/campaigns";
import type { PhoneCall } from "@/types/phone";
import type { Tag } from "@/types/tags";
import type { Teammate } from "@/types/team";
import type { WhatsappTemplate } from "@/types/whatsapp";
import type { VisitorChat } from "@/types/websiteChat";

/** web = the website chat; sms and whatsapp = an agent's phone line; messenger and instagram = a Facebook Page; call = a phone call; email = a sorted email. */
export type InboxChannel = "web" | "sms" | "whatsapp" | "messenger" | "instagram" | "telegram" | "facebook_comment" | "instagram_comment" | "call" | "email";
/** `comments` lists Facebook and Instagram comments together. */
/** `mine` = given to the signed-in person; `unassigned` = needs a person and nobody has it. */
export type InboxTab = "" | "waiting" | "mine" | "unassigned" | "comments" | InboxChannel;

/** One row of `GET /conversations`: a conversation or a call, newest first. */
/** Who on the team has it, and how many internal notes it carries (chats and emails; calls have neither). */
export type TeamMarks = { assignee: Teammate | null; notes: number };

export type InboxItem = TeamMarks & (
  | { kind: "chat"; id: string; at: string; channel: Exclude<InboxChannel, "call" | "email">; chat: VisitorChat }
  | { kind: "call"; id: string; at: string; channel: "call"; call: PhoneCall }
  | { kind: "email"; id: string; at: string; channel: "email"; email: EmailRow }
);

/** drafted: a reply waits for approval · needs_review: a person should handle it · sent / auto_sent: answered. */
export type EmailStatus = "sorted" | "drafted" | "needs_review" | "sent" | "auto_sent" | "dismissed" | "failed";

/** One reply that went out to an email: the first answer, or a follow-up after it. */
export type EmailReply = { id: string; subject: string; body: string; sentBy: "user" | "auto" | "agent"; sentAt: string };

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
  /** In a thread read only: the email as sent, cleaned by the backend; empty for plain-text emails and ones stored before HTML was kept. */
  html: string;
  /** In a thread read only: every reply sent to it, oldest first. */
  replies: EmailReply[];
  at: string;
};

/** Who a pane can call, text or email back (any part may be unknown). */
export type ReachContact = { name: string; phone: string; email: string; leadId: string };

export type EmailThread = {
  email: EmailRow;
  /** Earlier emails from the same person to the same mailbox, oldest first. */
  earlier: EmailRow[];
  /** What they wrote after this one, oldest first (no bodies: each opens on its own). */
  later: EmailRow[];
  mailbox: { id: string; email: string; provider: string; authType: "password" | "oauth"; canSend: boolean; replyMode: "draft" | "auto" | "custom"; assistant: boolean; active: boolean } | null;
  contact: ReachContact;
  team: TeamMarks;
};

export type InboxCounts = { waiting: number; mine: number; unassigned: number; web: number; sms: number; whatsapp: number; messenger: number; instagram: number; telegram: number; comments: number; call: number; email: number; missed: number };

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

/** How the inbox reaches someone: the agent on a line calls them, a text or WhatsApp opens their thread, or an email goes out. */
export type ReachKind = "call" | "sms" | "whatsapp" | "email";

/** `GET /conversations/reach`: what this workspace can reach people with. `phoneAgentId` is where a line gets set up when there is none. */
export type ReachLine = SendLine & {
  agentName: string;
  /** WhatsApp: until when a free message can still go to this person (empty = the 24-hour window is shut). */
  windowUntil: string;
  /** Approved WhatsApp templates on this number's account. */
  templates: WhatsappTemplate[];
  /** A number bought in Dexisphere (WhatsApp goes on it through Facebook). */
  bought: boolean;
};
export type ReachOptions = { lines: ReachLine[]; senders: CampaignSender[]; phoneAgentId: string };

/** A missing piece the backend names on a refused reach. */
export type ReachNeed = "phone" | "whatsapp" | "mailbox";

export type CustomerHistory = {
  customer: CustomerProfile;
  tags: Tag[];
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
