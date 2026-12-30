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

export type ChatMessage = { id: string; role: ChatRole; text: string; at: string };

/** One visitor conversation (`/widget-chats`). */
export type VisitorChat = {
  id: string;
  agentId: string;
  agentName: string;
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
