import type { PillTone } from "@/components/ui/Pill";
import type { BroadcastStatus } from "@/types/tags";

export const BROADCAST_STATUS: Record<BroadcastStatus, { label: string; tone: PillTone }> = {
  scheduled: { label: "Scheduled", tone: "neutral" }, sending: { label: "Sending", tone: "warn" }, sent: { label: "Sent", tone: "good" },
  cancelled: { label: "Cancelled", tone: "neutral" }, failed: { label: "Failed", tone: "bad" },
};

export const BROADCAST_CHANNEL = { sms: "Text", whatsapp: "WhatsApp", email: "Email" } as const;
