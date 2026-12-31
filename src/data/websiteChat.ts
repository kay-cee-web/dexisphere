import type { PillTone } from "@/components/ui/Pill";
import type { AskEmail, ChatStatus, WidgetPosition } from "@/types/websiteChat";

/** Only used until the owner picks one; the widget's real colour is theirs, set at run time. */
export const DEFAULT_COLOR = "#4f46e5";

/** Conversations live in Records › Inbox, with texts, WhatsApp and calls. */
export const CHATS_HREF = "/records/inbox";
export const websiteChatHref = (agentId: string) => `/agents/${encodeURIComponent(agentId)}/settings?section=website`;

/** How often the open chat is read again for new messages. */
export const CHAT_POLL_MS = 4000;
/** How often the visitor's widget checks for a person's reply. */
export const WIDGET_POLL_MS = 4000;

export const STATUS_LOOK: Record<ChatStatus, { label: string; tone: PillTone }> = {
  open: { label: "Agent answering", tone: "good" },
  waiting: { label: "Waiting for you", tone: "warn" },
  human: { label: "You're answering", tone: "accent" },
  closed: { label: "Closed", tone: "neutral" },
};


export const ASK_EMAIL_OPTIONS: { value: AskEmail; label: string }[] = [
  { value: "optional", label: "Ask, but let them skip" },
  { value: "required", label: "Require it before chatting" },
  { value: "none", label: "Don't ask up front" },
];

export const POSITION_OPTIONS: { value: WidgetPosition; label: string }[] = [
  { value: "right", label: "Bottom right" },
  { value: "left", label: "Bottom left" },
];

/** Where the visitor's token for an unfinished chat is kept (per widget), so a reload resumes it. */
export const visitorStoreKey = (key: string) => `dexi-widget:${key}`;
