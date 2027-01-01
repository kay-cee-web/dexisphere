import { AtSign, Calendar, Camera, Send, CreditCard, FileText, Globe, Mail, MessageCircle, MessageCircleMore, MessageSquareQuote, MessageSquareText, Phone, Repeat, StickyNote, type LucideIcon } from "lucide-react";
import type { HistoryEventType, InboxChannel, InboxCounts, InboxTab, ReachKind } from "@/types/conversations";

/** Records › Inbox: website chat, texts, WhatsApp and calls in one list. */
export const INBOX_HREF = "/records/inbox";
export const INBOX_REPORTS_HREF = "/records/inbox/reports";
export const inboxChatHref = (id: string) => `${INBOX_HREF}?chat=${encodeURIComponent(id)}`;
export const inboxCallHref = (id: string) => `${INBOX_HREF}?call=${encodeURIComponent(id)}`;
export const inboxEmailHref = (id: string) => `${INBOX_HREF}?email=${encodeURIComponent(id)}`;
/** An inbox row id ("chat-40", "call-12", "email-7") as its link. */
export const inboxRowHref = (rowId: string) => {
  const cut = rowId.indexOf("-");
  return cut > 0 ? `${INBOX_HREF}?${rowId.slice(0, cut)}=${encodeURIComponent(rowId.slice(cut + 1))}` : INBOX_HREF;
};

/** One customer: everything that happened with them. */
export const customerHref = (leadId: string) => `/records/customers/${encodeURIComponent(leadId)}`;

/** How often the open inbox is read again. A conversation that's open polls on its own, faster. */
export const INBOX_POLL_MS = 15000;
export const INBOX_PAGE = 30;

/** `logo` (in public/logos) replaces the icon on the avatar badge, for channels with a brand of their own. */
export const CHANNEL_LOOK: Record<InboxChannel, { label: string; short: string; icon: LucideIcon; logo?: string }> = {
  web: { label: "Website chat", short: "Website", icon: Globe },
  sms: { label: "Text message", short: "Text", icon: MessageSquareText },
  whatsapp: { label: "WhatsApp", short: "WhatsApp", icon: MessageCircle },
  messenger: { label: "Messenger", short: "Messenger", icon: MessageCircleMore, logo: "messenger" },
  instagram: { label: "Instagram", short: "Instagram", icon: Camera, logo: "instagram_dm" },
  telegram: { label: "Telegram", short: "Telegram", icon: Send, logo: "telegram" },
  facebook_comment: { label: "Facebook comment", short: "Comment", icon: MessageSquareQuote, logo: "facebook" },
  instagram_comment: { label: "Instagram comment", short: "Comment", icon: MessageSquareQuote, logo: "instagram_dm" },
  call: { label: "Phone call", short: "Call", icon: Phone },
  email: { label: "Email", short: "Email", icon: AtSign },
};

export const INBOX_TABS: { value: InboxTab; label: string; count?: Exclude<keyof InboxCounts, "missed"> }[] = [
  { value: "", label: "All" },
  { value: "waiting", label: "Waiting", count: "waiting" },
  { value: "mine", label: "Mine", count: "mine" },
  { value: "unassigned", label: "Unassigned", count: "unassigned" },
  { value: "email", label: "Email", count: "email" },
  { value: "web", label: "Website", count: "web" },
  { value: "sms", label: "Texts", count: "sms" },
  { value: "whatsapp", label: "WhatsApp", count: "whatsapp" },
  { value: "messenger", label: "Messenger", count: "messenger" },
  { value: "instagram", label: "Instagram", count: "instagram" },
  { value: "telegram", label: "Telegram", count: "telegram" },
  { value: "comments", label: "Comments", count: "comments" },
  { value: "call", label: "Calls", count: "call" },
];

export const EVENT_LOOK: Record<HistoryEventType, { label: string; icon: LucideIcon }> = {
  conversation: { label: "Conversation", icon: MessageSquareText },
  call: { label: "Call", icon: Phone },
  appointment: { label: "Appointment", icon: Calendar },
  email: { label: "Email", icon: Mail },
  payment: { label: "Payment", icon: CreditCard },
  form: { label: "Form", icon: FileText },
  sequence: { label: "Sequence", icon: Repeat },
  note: { label: "Note", icon: StickyNote },
};

export const HISTORY_FILTERS: { value: "" | HistoryEventType; label: string }[] = [
  { value: "", label: "Everything" },
  { value: "conversation", label: "Conversations" },
  { value: "call", label: "Calls" },
  { value: "appointment", label: "Appointments" },
  { value: "email", label: "Emails" },
  { value: "payment", label: "Payments" },
];

/** The ways to reach someone from a pane, in button order, with what the send button says. */
export const REACH_KINDS: { value: ReachKind; label: string; send: string; icon: LucideIcon }[] = [
  { value: "call", label: "Call", send: "Call now", icon: Phone },
  { value: "sms", label: "Text", send: "Send text", icon: MessageSquareText },
  { value: "whatsapp", label: "WhatsApp", send: "Send on WhatsApp", icon: MessageCircle },
  { value: "email", label: "Email", send: "Send email", icon: Mail },
];
