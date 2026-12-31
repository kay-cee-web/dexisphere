import type { PillTone } from "@/components/ui/Pill";
import type { TemplateCategory, TemplateStatus } from "@/types/whatsapp";

/** WhatsApp's two categories a business template can be (authentication is for one-time codes, not offered). */
export const TEMPLATE_CATEGORIES: { value: TemplateCategory; label: string; hint: string }[] = [
  { value: "utility", label: "Update", hint: "About something they booked, bought or asked for: a reminder, a confirmation, a follow-up. Cheaper, and approved faster." },
  { value: "marketing", label: "Marketing", hint: "Offers, news, invitations and anything else meant to sell. Customers can mute these." },
];

export const TEMPLATE_LANGUAGES = [
  { value: "en", label: "English" },
  { value: "en_US", label: "English (US)" },
  { value: "en_GB", label: "English (UK)" },
  { value: "es", label: "Spanish" },
  { value: "es_MX", label: "Spanish (Mexico)" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "pt_BR", label: "Portuguese (Brazil)" },
  { value: "it", label: "Italian" },
  { value: "nl", label: "Dutch" },
];

export const TEMPLATE_STARTER = "Hi {{1}}, thanks for getting in touch with us. Do you still want help with your booking? Just reply here and we'll sort it out.";

export const TEMPLATE_STATUS_LOOK: Record<TemplateStatus, { label: string; tone: PillTone }> = {
  approved: { label: "Approved", tone: "good" },
  pending: { label: "Waiting for WhatsApp", tone: "accent" },
  rejected: { label: "Rejected", tone: "bad" },
  paused: { label: "Paused by WhatsApp", tone: "warn" },
  disabled: { label: "Disabled by WhatsApp", tone: "bad" },
};
