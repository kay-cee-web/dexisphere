/** A customer tag ("VIP", "Bridal"). `customers` is how many have it (list reads only). */
/** `listId`: its twin list (lists became tags), which the features built on lists use. */
export type Tag = { id: string; name: string; color: TagColor; customers: number | null; listId: string; createdAt: string };

export type TagColor = "slate" | "blue" | "green" | "amber" | "red" | "violet" | "pink" | "teal";

export type BroadcastChannel = "sms" | "whatsapp" | "email";
export type BroadcastStatus = "scheduled" | "sending" | "sent" | "cancelled" | "failed";

/** Who a broadcast goes to: anyone in one of the lists, plus anyone with any (or all) of the tags. */
export type Audience = { tagIds: string[]; listIds: string[]; match: "any" | "all" };

export type Broadcast = {
  id: string;
  name: string;
  channel: BroadcastChannel;
  status: BroadcastStatus;
  audience: Audience;
  body: string;
  subject: string;
  recipients: number;
  skipped: number;
  skippedWhy: { no_contact?: number; opted_out?: number; duplicate?: number } | null;
  stats: { sent: number; failed: number; queued: number };
  error: string;
  sendAt: string;
  finishedAt: string;
  createdAt: string;
};

export type BroadcastRecipient = { leadId: string; to: string; name: string; status: string; error: string; sentAt: string };

export type BroadcastLine = { id: string; number: string; whatsapp: boolean };
export type BroadcastTemplate = { id: string; name: string; body: string; variables: string[] };

export type BroadcastsState = { broadcasts: Broadcast[]; lines: BroadcastLine[]; templates: BroadcastTemplate[] };

export type BroadcastPreview = { total: number; reachable: number; skipped: { no_contact: number; opted_out: number; duplicate: number }; sample: { name: string; to: string }[] };

export type BroadcastInput = {
  name: string;
  channel: BroadcastChannel;
  audience: Audience;
  body: string;
  subject: string;
  lineId: string;
  templateId: string;
  variables: Record<string, string>;
  sender: string;
  sendAt: string;
};

/** A workspace's Telegram bot answering customers (`/telegram/bots`). */
export type TelegramBot = {
  id: string;
  username: string;
  name: string;
  link: string;
  agentId: string;
  agentName: string;
  isActive: boolean;
  answer: boolean;
  canBook: boolean;
  error: string;
  conversations: number;
};
