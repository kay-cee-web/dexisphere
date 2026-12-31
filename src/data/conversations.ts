import { AtSign, Calendar, CreditCard, FileText, Globe, Mail, MessageCircle, MessageSquareText, Phone, Repeat, StickyNote, type LucideIcon } from "lucide-react";
import type { HistoryEventType, InboxChannel, InboxTab } from "@/types/conversations";

/** Records › Inbox: website chat, texts, WhatsApp and calls in one list. */
export const INBOX_HREF = "/records/inbox";
export const inboxChatHref = (id: string) => `${INBOX_HREF}?chat=${encodeURIComponent(id)}`;
export const inboxCallHref = (id: string) => `${INBOX_HREF}?call=${encodeURIComponent(id)}`;
export const inboxEmailHref = (id: string) => `${INBOX_HREF}?email=${encodeURIComponent(id)}`;

/** One customer: everything that happened with them. */
export const customerHref = (leadId: string) => `/records/customers/${encodeURIComponent(leadId)}`;

/** How often the open inbox is read again. A conversation that's open polls on its own, faster. */
export const INBOX_POLL_MS = 15000;
export const INBOX_PAGE = 30;

export const CHANNEL_LOOK: Record<InboxChannel, { label: string; short: string; icon: LucideIcon }> = {
  web: { label: "Website chat", short: "Website", icon: Globe },
  sms: { label: "Text message", short: "Text", icon: MessageSquareText },
  whatsapp: { label: "WhatsApp", short: "WhatsApp", icon: MessageCircle },
  call: { label: "Phone call", short: "Call", icon: Phone },
  email: { label: "Email", short: "Email", icon: AtSign },
};

export const INBOX_TABS: { value: InboxTab; label: string; count?: "waiting" | InboxChannel }[] = [
  { value: "", label: "All" },
  { value: "waiting", label: "Waiting", count: "waiting" },
  { value: "email", label: "Email", count: "email" },
  { value: "web", label: "Website", count: "web" },
  { value: "sms", label: "Texts", count: "sms" },
  { value: "whatsapp", label: "WhatsApp", count: "whatsapp" },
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
