/**
 * Phone calls (backend 2026-12-30): an agent answers, and calls from, a number
 * Dexisphere sold the workspace (rented in tokens) or one of the user's own
 * Twilio numbers. The user's own SIM or office number can be shown on the
 * agent's calls once verified (`callerId`), and forwarded to the agent.
 */
export type PhoneLine = {
  isActive: boolean;
  senderId: string;
  /** A number bought through Dexisphere; empty when the line runs on the user's own Twilio. */
  phoneNumberId: string;
  callerId: string;
  callerIdStatus: "" | "pending" | "verified" | "failed";
  phoneNumber: string;
  answerCalls: boolean;
  greeting: string;
  voice: string;
  transferTo: string;
  canBook: boolean;
  maxMinutes: number;
  /** Text a caller back when a call is missed or drops. */
  textBack: boolean;
  /** The owner's own wording; empty = the default. `{agent}` becomes the agent's name. */
  textBackMessage: string;
  /** The agent answers texts to this number (Records › Inbox). */
  answerTexts: boolean;
  /** …and WhatsApp, when the number is a WhatsApp sender in Twilio. */
  answerWhatsapp: boolean;
  /** Why texts or WhatsApp couldn't be switched on, in the backend's words. */
  messagingError: string;
  conversations: number;
  lastError: string;
  callsToday: number;
  minutesMonth: number;
};

/** What the settings form edits. */
export type PhoneInput = Pick<
  PhoneLine,
  | "isActive" | "senderId" | "phoneNumberId" | "answerCalls" | "greeting" | "voice" | "transferTo" | "canBook" | "maxMinutes"
  | "textBack" | "textBackMessage" | "answerTexts" | "answerWhatsapp"
>;

export type PhoneSettings = {
  line: PhoneLine | null;
  defaults: PhoneInput;
  /** Twilio numbers saved under Plugins → Twilio. */
  senders: { id: string; number: string }[];
  /** Numbers the workspace bought through Dexisphere. */
  numbers: OwnedNumber[];
  voices: string[];
  tokensPerMinute: number;
  /** Per minute on a bought number (Twilio's minutes are included). */
  tokensPerMinuteNumber: number;
  /** The least a number costs a month. */
  monthlyFrom: number;
  /** The default text-back, with this agent's name in it. */
  textBackExample: string;
  /** Tokens per text on a bought number: same country / abroad. Free on the user's own Twilio. */
  textTokensLocal: number;
  textTokensAbroad: number;
  /** The server has the voice bridge set up. */
  ready: boolean;
};

export type OwnedNumber = {
  id: string;
  number: string;
  country: string;
  locality: string;
  monthlyTokens: number;
  status: "active" | "grace";
  renewsAt: string;
  graceUntil: string;
};

export type AvailableNumber = { number: string; friendly: string; locality: string };

export type NumberSearch = { numbers: AvailableNumber[]; price: { usd: number; tokens: number } };

export type CallTurn = { role: "agent" | "caller"; text: string; at: number | null };

export type CallDirection = "in" | "out";

export type PhoneCall = {
  id: string;
  agentId: string;
  agentName: string;
  direction: CallDirection;
  phone: string;
  name: string;
  leadId: string;
  status: string;
  outcome: string;
  summary: string;
  booked: boolean;
  transferred: boolean;
  /** Seconds on the line. */
  duration: number;
  tokens: number;
  error: string;
  /** The text sent to a caller after a missed or dropped call. */
  textBack: { sentAt: string; status: string; error: string } | null;
  createdAt: string;
  endedAt: string;
  purpose: string;
  transcript: CallTurn[];
};
