import type { PillTone } from "@/components/ui/Pill";

export const CALLS_HREF = "/records/calls";
export const callHref = (id: string) => `${CALLS_HREF}?call=${encodeURIComponent(id)}`;
export const phoneSettingsHref = (agentId: string) => `/agents/${encodeURIComponent(agentId)}/settings?section=phone`;
export const TWILIO_HREF = (agentId: string) => `/agents/${encodeURIComponent(agentId)}/plugins?tab=connectors`;

/** The realtime model's voices, worded for people. marin and cedar sound most natural on a phone line. */
export const VOICE_LABELS: Record<string, string> = {
  marin: "Marin — warm, natural", cedar: "Cedar — calm, natural", alloy: "Alloy — even", ash: "Ash — clear",
  ballad: "Ballad — soft", coral: "Coral — bright", echo: "Echo — steady", sage: "Sage — gentle",
  shimmer: "Shimmer — light", verse: "Verse — expressive",
};

export const OUTCOME_LABELS: Record<string, string> = {
  answered_question: "Answered", booked: "Booked", interested: "Interested", not_interested: "Not interested",
  call_back: "Call back", message_taken: "Message taken", wrong_number: "Wrong number", do_not_call: "Do not call",
  transferred: "Transferred", voicemail: "Voicemail", no_answer: "No answer", busy: "Busy", failed: "Failed", other: "Done",
};

export const STATUS_LOOK: Record<string, { label: string; tone: PillTone }> = {
  queued: { label: "Starting", tone: "neutral" },
  ringing: { label: "Ringing", tone: "warn" },
  in_progress: { label: "On the call", tone: "good" },
  completed: { label: "Ended", tone: "neutral" },
  no_answer: { label: "No answer", tone: "warn" },
  busy: { label: "Busy", tone: "warn" },
  failed: { label: "Failed", tone: "bad" },
};

export type CallFilter = "" | "in" | "out" | "missed";

export const CALL_FILTERS: { value: CallFilter; label: string }[] = [
  { value: "", label: "All" },
  { value: "in", label: "Incoming" },
  { value: "out", label: "Outgoing" },
  { value: "missed", label: "Missed" },
];
