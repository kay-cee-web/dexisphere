export type AskEmail = "none" | "optional" | "required";
export type WidgetPosition = "right" | "left";

/** An agent's website chat as the owner sees it (`/agents/{id}/website-chat`). */
export type WebsiteChat = {
  id: string;
  publicKey: string;
  isActive: boolean;
  title: string;
  greeting: string;
  color: string;
  position: WidgetPosition;
  askEmail: AskEmail;
  launcherText: string;
  allowedDomains: string[];
  dailyLimit: number;
  canBook: boolean;
  repliesToday: number;
  embed: string;
  previewUrl: string;
  chats: number;
};

/** What the form edits and saves. */
export type WebsiteChatInput = Pick<
  WebsiteChat,
  "isActive" | "title" | "greeting" | "color" | "position" | "askEmail" | "launcherText" | "allowedDomains" | "dailyLimit" | "canBook"
>;

/** open: the agent answers · waiting: a visitor asked for a person · human: the owner is answering · closed */
export type ChatStatus = "open" | "waiting" | "human" | "closed";
export type ChatRole = "visitor" | "agent" | "owner";

/** Texts and WhatsApp only: Twilio's word on a reply. */
export type DeliveryStatus = "" | "sent" | "delivered" | "read" | "failed";

/** `visibility` on comments: under the comment for everyone, or a private message about it. */
export type ChatMessage = { id: string; role: ChatRole; text: string; at: string; status: DeliveryStatus; error: string; visibility?: "public" | "private" | "";
  /** Owner side: which teammate wrote it (empty = the signed-in person's own, or unknown). */
  by?: string };

/** web = the website chat; sms and whatsapp = the agent's phone line, one thread per customer number; messenger and instagram = a Facebook Page. */
/** facebook_comment and instagram_comment: a comment on one of the Page's posts, one conversation per top-level comment. */
export type ChatChannel = "web" | "sms" | "whatsapp" | "messenger" | "instagram" | "telegram" | "facebook_comment" | "instagram_comment";

/** One customer conversation (`/widget-chats`): a website chat, or a text or WhatsApp thread. */
export type VisitorChat = {
  id: string;
  agentId: string;
  agentName: string;
  channel: ChatChannel;
  /** The customer's number on texts and WhatsApp. */
  contact: string;
  /** The agent's number the thread runs on. */
  lineNumber: string;
  /** Messenger and Instagram: the Facebook Page (and its Instagram account) it came to. `contact` is then Meta's id for them, never shown. */
  page: { name: string; instagram: string } | null;
  /** Comments: the post it is on (link and opening words), and whether its one private message has gone. */
  post: { url: string; text: string } | null;
  privateSent: boolean;
  status: ChatStatus;
  visitorName: string;
  visitorEmail: string;
  visitorPhone: string;
  leadId: string | null;
  site: string;
  pageUrl: string;
  handoffReason: string;
  messagesCount: number;
  tokensUsed: number;
  lastMessage: { role: ChatRole; text: string } | null;
  unread: boolean;
  lastMessageAt: string;
  createdAt: string;
};

/** The public side: how a widget draws itself (`/widget/{key}`). */
export type WidgetConfig = {
  title: string;
  greeting: string;
  color: string;
  position: WidgetPosition;
  askEmail: AskEmail;
  launcherText: string;
  initial: string;
};
